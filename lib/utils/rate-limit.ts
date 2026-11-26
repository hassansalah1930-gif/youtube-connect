// YouTube Connect - Rate Limiting Utilities
// Server-side rate limiting using in-memory store (for simple deployments)
// For production, use Upstash Redis or similar

import { RATE_LIMITS } from '@/lib/constants';

// ============================================
// In-Memory Rate Limit Store (Simple, for single-instance deployments)
// ============================================

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}, 60000); // Every minute

// ============================================
// Rate Limiter Class
// ============================================

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyPrefix?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  total: number;
}

export class RateLimiter {
  private config: Required<RateLimitConfig>;

  constructor(config: RateLimitConfig) {
    this.config = {
      maxRequests: config.maxRequests,
      windowMs: config.windowMs,
      keyPrefix: config.keyPrefix || 'ratelimit',
    };
  }

  private getKey(identifier: string): string {
    return `${this.config.keyPrefix}:${identifier}`;
  }

  async check(identifier: string): Promise<RateLimitResult> {
    const key = this.getKey(identifier);
    const now = Date.now();
    const entry = rateLimitStore.get(key);

    if (!entry || entry.resetAt < now) {
      // First request or window expired
      const resetAt = now + this.config.windowMs;
      rateLimitStore.set(key, { count: 1, resetAt });
      return {
        allowed: true,
        remaining: this.config.maxRequests - 1,
        resetAt,
        total: this.config.maxRequests,
      };
    }

    if (entry.count >= this.config.maxRequests) {
      // Rate limited
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
        total: this.config.maxRequests,
      };
    }

    // Increment count
    entry.count++;
    rateLimitStore.set(key, entry);

    return {
      allowed: true,
      remaining: this.config.maxRequests - entry.count,
      resetAt: entry.resetAt,
      total: this.config.maxRequests,
    };
  }

  async reset(identifier: string): Promise<void> {
    const key = this.getKey(identifier);
    rateLimitStore.delete(key);
  }
}

// ============================================
// Pre-configured Rate Limiters
// ============================================

// Channel submission: 5 per day per IP
export const channelSubmissionLimiter = new RateLimiter({
  maxRequests: RATE_LIMITS.channel_submission_per_ip_per_day,
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  keyPrefix: 'channel_submit',
});

// Channel submission hourly: 2 per hour per IP
export const channelSubmissionHourlyLimiter = new RateLimiter({
  maxRequests: RATE_LIMITS.channel_submission_per_ip_per_hour,
  windowMs: 60 * 60 * 1000, // 1 hour
  keyPrefix: 'channel_submit_hourly',
});

// Report submission: 10 per hour per IP
export const reportSubmissionLimiter = new RateLimiter({
  maxRequests: RATE_LIMITS.report_per_ip_per_hour,
  windowMs: 60 * 60 * 1000, // 1 hour
  keyPrefix: 'report_submit',
});

// General API: 60 per minute per IP
export const apiLimiter = new RateLimiter({
  maxRequests: RATE_LIMITS.api_requests_per_minute,
  windowMs: 60 * 1000, // 1 minute
  keyPrefix: 'api',
});

// ============================================
// Middleware Helper for Next.js API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';

export interface RateLimitMiddlewareOptions {
  limiter: RateLimiter;
  getIdentifier?: (request: NextRequest) => string;
  onLimitExceeded?: (request: NextRequest, result: RateLimitResult) => NextResponse;
}

export function createRateLimitMiddleware(options: RateLimitMiddlewareOptions) {
  const { limiter, getIdentifier, onLimitExceeded } = options;

  return async function rateLimitMiddleware(request: NextRequest): Promise<NextResponse | null> {
    const identifier = getIdentifier
      ? getIdentifier(request)
      : request.ip || request.headers.get('x-forwarded-for') || 'unknown';

    const result = await limiter.check(identifier);

    // Add rate limit headers
    const headers = new Headers();
    headers.set('X-RateLimit-Limit', result.total.toString());
    headers.set('X-RateLimit-Remaining', result.remaining.toString());
    headers.set('X-RateLimit-Reset', Math.ceil(result.resetAt / 1000).toString());

    if (!result.allowed) {
      const retryAfter = Math.ceil((result.resetAt - Date.now()) / 1000);
      headers.set('Retry-After', retryAfter.toString());

      if (onLimitExceeded) {
        return onLimitExceeded(request, result);
      }

      return new NextResponse(
        JSON.stringify({
          success: false,
          error: 'تم تجاوز الحد المسموح من الطلبات. يرجى المحاولة لاحقاً.',
          retry_after: retryAfter,
        }),
        {
          status: 429,
          headers,
        }
      );
    }

    // Return null to continue, but we need to attach headers somehow
    // In Next.js middleware, we can't modify response headers after the fact easily
    // So we'll return the response with headers if limited, or null to continue
    return null;
  };
}

// ============================================
// Helper to apply rate limit headers to a response
// ============================================

export function applyRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult
): NextResponse {
  response.headers.set('X-RateLimit-Limit', result.total.toString());
  response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
  response.headers.set('X-RateLimit-Reset', Math.ceil(result.resetAt / 1000).toString());
  return response;
}

// ============================================
// Server Action Rate Limiting Wrapper
// ============================================

export async function withRateLimit<T>(
  identifier: string,
  limiter: RateLimiter,
  action: () => Promise<T>
): Promise<{ success: boolean; data?: T; error?: string; rateLimit?: RateLimitResult }> {
  const result = await limiter.check(identifier);

  if (!result.allowed) {
    return {
      success: false,
      error: 'تم تجاوز الحد المسموح من الطلبات. يرجى المحاولة لاحقاً.',
      rateLimit: result,
    };
  }

  try {
    const data = await action();
    return { success: true, data, rateLimit: result };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'حدث خطأ غير متوقع',
      rateLimit: result,
    };
  }
}

// ============================================
// Upstash Redis Integration (Optional, for production)
// ============================================

/**
 * Upstash Redis Rate Limiter
 * Use this for production deployments with multiple instances
 * Requires: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN env vars
 */
export class UpstashRateLimiter {
  private url: string;
  private token: string;
  private prefix: string;

  constructor(prefix: string = 'ratelimit') {
    this.url = process.env.UPSTASH_REDIS_REST_URL || '';
    this.token = process.env.UPSTASH_REDIS_REST_TOKEN || '';
    this.prefix = prefix;

    if (!this.url || !this.token) {
      console.warn('Upstash Redis credentials not configured. Rate limiting will use in-memory store.');
    }
  }

  private async request(method: string, path: string, body?: unknown) {
    if (!this.url || !this.token) {
      throw new Error('Upstash Redis not configured');
    }

    const response = await fetch(`${this.url}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`Upstash request failed: ${response.status}`);
    }

    return response.json();
  }

  async check(identifier: string, maxRequests: number, windowMs: number): Promise<RateLimitResult> {
    if (!this.url || !this.token) {
      // Fallback to in-memory
      const limiter = new RateLimiter({ maxRequests, windowMs, keyPrefix: this.prefix });
      return limiter.check(identifier);
    }

    const key = `${this.prefix}:${identifier}`;
    const now = Date.now();
    const windowSec = Math.ceil(windowMs / 1000);

    try {
      // Use Upstash's sliding window rate limit
      // This is a simplified implementation - Upstash has built-in rate limiting
      const result = await this.request('POST', '/ratelimit', {
        key,
        limit: maxRequests,
        window: windowSec,
      });

      return {
        allowed: result.allowed,
        remaining: result.remaining,
        resetAt: now + windowMs,
        total: maxRequests,
      };
    } catch (error) {
      console.error('Upstash rate limit error:', error);
      // Fallback to in-memory
      const limiter = new RateLimiter({ maxRequests, windowMs, keyPrefix: this.prefix });
      return limiter.check(identifier);
    }
  }
}

// ============================================
// Export singleton for Upstash (if configured)
// ============================================

let upstashLimiter: UpstashRateLimiter | null = null;

export function getUpstashLimiter(): UpstashRateLimiter | null {
  if (!upstashLimiter && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    upstashLimiter = new UpstashRateLimiter();
  }
  return upstashLimiter;
}