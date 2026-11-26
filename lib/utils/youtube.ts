// YouTube Connect - YouTube Utilities
// Helper functions for YouTube URL handling and data extraction

import { YOUTUBE_URL_PATTERNS, YOUTUBE_CHANNEL_ID_PATTERN } from '@/lib/constants';

// ============================================
// URL Validation & Parsing
// ============================================

export interface YouTubeChannelInfo {
  channel_id?: string;
  custom_url?: string;
  url_type: 'channel_id' | 'custom_url' | 'user' | 'handle' | 'short' | 'unknown';
  is_valid: boolean;
}

/**
 * Parse a YouTube URL and extract channel information
 */
export function parseYouTubeUrl(url: string): YouTubeChannelInfo {
  try {
    const parsedUrl = new URL(url);

    // Validate it's a YouTube domain
    const hostname = parsedUrl.hostname.replace('www.', '');
    if (!['youtube.com', 'youtu.be'].includes(hostname)) {
      return { is_valid: false, url_type: 'unknown' };
    }

    const pathname = parsedUrl.pathname;

    // Channel ID format: /channel/UC...
    if (pathname.startsWith('/channel/')) {
      const channelId = pathname.replace('/channel/', '').split('/')[0];
      if (YOUTUBE_CHANNEL_ID_PATTERN.test(channelId)) {
        return {
          channel_id: channelId,
          url_type: 'channel_id',
          is_valid: true,
        };
      }
    }

    // Custom URL format: /c/...
    if (pathname.startsWith('/c/')) {
      const customUrl = pathname.replace('/c/', '').split('/')[0];
      return {
        custom_url: customUrl,
        url_type: 'custom_url',
        is_valid: true,
      };
    }

    // User format: /user/...
    if (pathname.startsWith('/user/')) {
      const userName = pathname.replace('/user/', '').split('/')[0];
      return {
        custom_url: userName,
        url_type: 'user',
        is_valid: true,
      };
    }

    // Handle format: /@...
    if (pathname.startsWith('/@')) {
      const handle = pathname.replace('/@', '').split('/')[0];
      return {
        custom_url: handle,
        url_type: 'handle',
        is_valid: true,
      };
    }

    // Short format: youtu.be/...
    if (hostname === 'youtu.be') {
      const videoId = pathname.replace('/', '').split('?')[0];
      return {
        custom_url: videoId,
        url_type: 'short',
        is_valid: true,
      };
    }

    return { is_valid: false, url_type: 'unknown' };
  } catch {
    return { is_valid: false, url_type: 'unknown' };
  }
}

/**
 * Normalize YouTube URL to standard format
 */
export function normalizeYouTubeUrl(url: string): string {
  const info = parseYouTubeUrl(url);

  if (!info.is_valid) {
    return url; // Return as-is if can't parse
  }

  // Prefer channel ID format if available
  if (info.channel_id) {
    return `https://www.youtube.com/channel/${info.channel_id}`;
  }

  // Otherwise use handle format (modern)
  if (info.custom_url) {
    // Check if it's already a handle (starts with @)
    if (info.url_type === 'handle') {
      return `https://www.youtube.com/@${info.custom_url}`;
    }
    return `https://www.youtube.com/@${info.custom_url}`;
  }

  return url;
}

/**
 * Generate all possible YouTube URL formats for a channel
 */
export function generateYouTubeUrls(channelId: string, customUrl?: string): string[] {
  const urls = [
    `https://www.youtube.com/channel/${channelId}`,
  ];

  if (customUrl) {
    urls.push(
      `https://www.youtube.com/@${customUrl}`,
      `https://www.youtube.com/c/${customUrl}`,
      `https://www.youtube.com/user/${customUrl}`
    );
  }

  return urls;
}

/**
 * Check if a URL is a valid YouTube channel URL (not video, playlist, etc.)
 */
export function isYouTubeChannelUrl(url: string): boolean {
  const info = parseYouTubeUrl(url);
  return info.is_valid && info.url_type !== 'short';
}

// ============================================
// Thumbnail URL Generation
// ============================================

export interface ThumbnailSizes {
  default: string;
  medium: string;
  high: string;
  standard: string;
  maxres: string;
}

/**
 * Generate YouTube thumbnail URLs from channel ID
 * Note: These are the standard thumbnail URL patterns
 * Actual channel thumbnails may need to be fetched via API
 */
export function getChannelThumbnailUrls(channelId: string): ThumbnailSizes {
  const base = `https://yt3.ggpht.com/${channelId}`;
  return {
    default: `${base}=s88-c-k-c0x00ffffff-no-rj`,
    medium: `${base}=s240-c-k-c0x00ffffff-no-rj`,
    high: `${base}=s800-c-k-c0x00ffffff-no-rj`,
    standard: `${base}=s1280-c-k-c0x00ffffff-no-rj`,
    maxres: `${base}=s2560-c-k-c0x00ffffff-no-rj`,
  };
}

/**
 * Get the best available thumbnail URL for display
 */
export function getBestThumbnailUrl(channelId: string, preferredSize: keyof ThumbnailSizes = 'high'): string {
  const thumbnails = getChannelThumbnailUrls(channelId);
  return thumbnails[preferredSize] || thumbnails.high;
}

// ============================================
// Channel Data Extraction (for display)
// ============================================

/**
 * Extract display name from YouTube URL
 */
export function extractDisplayName(url: string): string {
  const info = parseYouTubeUrl(url);

  if (info.custom_url) {
    // Clean up the custom URL for display
    return info.custom_url.replace(/^@/, '');
  }

  if (info.channel_id) {
    return info.channel_id;
  }

  // Fallback: try to get last path segment
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    return segments[segments.length - 1] || 'YouTube Channel';
  } catch {
    return 'YouTube Channel';
  }
}

/**
 * Format channel URL for display (shortened)
 */
export function formatChannelUrlForDisplay(url: string): string {
  const info = parseYouTubeUrl(url);

  if (info.custom_url) {
    return `youtube.com/@${info.custom_url}`;
  }

  if (info.channel_id) {
    const shortId = info.channel_id.length > 20
      ? info.channel_id.substring(0, 20) + '...'
      : info.channel_id;
    return `youtube.com/channel/${shortId}`;
  }

  try {
    const parsed = new URL(url);
    return parsed.hostname + parsed.pathname;
  } catch {
    return url;
  }
}

// ============================================
// YouTube API Integration (Placeholder for future)
// ============================================

/**
 * Interface for YouTube channel data from API
 */
export interface YouTubeChannelData {
  id: string;
  title: string;
  description: string;
  customUrl?: string;
  publishedAt: string;
  thumbnails: {
    default: { url: string; width: number; height: number };
    medium: { url: string; width: number; height: number };
    high: { url: string; width: number; height: number };
  };
  statistics: {
    viewCount: string;
    subscriberCount: string;
    hiddenSubscriberCount: boolean;
    videoCount: string;
  };
  topicCategories?: string[];
  country?: string;
}

/**
 * Fetch channel data from YouTube Data API v3
 * Requires API key with YouTube Data API v3 enabled
 */
export async function fetchYouTubeChannelData(
  channelId: string,
  apiKey: string
): Promise<YouTubeChannelData | null> {
  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,topicDetails&id=${channelId}&key=${apiKey}`
    );

    if (!response.ok) {
      console.error('YouTube API error:', response.status);
      return null;
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return null;
    }

    return data.items[0] as YouTubeChannelData;
  } catch (error) {
    console.error('Failed to fetch YouTube channel data:', error);
    return null;
  }
}

/**
 * Fetch channel data by custom URL (handle)
 */
export async function fetchYouTubeChannelByHandle(
  handle: string,
  apiKey: string
): Promise<YouTubeChannelData | null> {
  try {
    // First search for the channel by handle
    const searchResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${encodeURIComponent(handle)}&key=${apiKey}`
    );

    if (!searchResponse.ok) return null;

    const searchData = await searchResponse.json();

    if (!searchData.items || searchData.items.length === 0) {
      return null;
    }

    const channelId = searchData.items[0].id.channelId;
    return fetchYouTubeChannelData(channelId, apiKey);
  } catch (error) {
    console.error('Failed to fetch YouTube channel by handle:', error);
    return null;
  }
}

// ============================================
// Utility: Check if channel exists/accessible
// ============================================

/**
 * Simple check if a YouTube channel URL is accessible
 * Uses a HEAD request to check if the page exists
 */
export async function checkYouTubeChannelAccessible(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      mode: 'no-cors', // This will always return opaque response
      cache: 'no-cache',
    });
    // With no-cors, we can't read the response, but if it doesn't throw, it's likely accessible
    return true;
  } catch {
    return false;
  }
}

/**
 * Alternative: Check via oEmbed endpoint (more reliable)
 */
export async function checkYouTubeChannelViaOEmbed(url: string): Promise<boolean> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    const response = await fetch(oembedUrl);
    return response.ok;
  } catch {
    return false;
  }
}