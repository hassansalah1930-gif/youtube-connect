import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { validateReport } from "@/lib/utils/validation";
import { reportSubmissionLimiter, getClientIp } from "@/lib/utils/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const admin = getAdminClient();
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = Math.min(parseInt(searchParams.get('per_page') || '25', 10), 100);
    const status = searchParams.get('status') || '';
    const channelId = searchParams.get('channel_id') || '';

    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let query = admin
      .from('reports')
      .select(`
        *,
        channels (id, channel_name, channel_url, status)
      `, { count: 'exact' });

    if (status) {
      query = query.eq('status', status);
    }

    if (channelId) {
      query = query.eq('channel_id', channelId);
    }

    query = query.order('created_at', { ascending: false }).range(from, to);

    const { data: reports, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch reports' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: reports || [],
      pagination: {
        current_page: page,
        per_page: perPage,
        total_count: count || 0,
        total_pages: Math.ceil((count || 0) / perPage),
        has_more: page < Math.ceil((count || 0) / perPage),
      },
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = getClientIp(request);
    const limit = await reportSubmissionLimiter.check(ip);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'تم تجاوز الحد المسموح للبلاغات. يرجى المحاولة لاحقاً.',
          rate_limit: limit,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { channel_id, reason, message } = body;

    // Validate input
    const validation = await validateReport({ channel_id, reason, message });
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', errors: validation.errors },
        { status: 400 }
      );
    }

    const admin = getAdminClient();

    // Check if channel exists
    const { data: channel, error: channelError } = await admin
      .from('channels')
      .select('id, status')
      .eq('id', channel_id)
      .single();

    if (channelError || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Insert report
    const { data: report, error } = await admin
      .from('reports')
      .insert({
        channel_id,
        reason,
        message: message.trim(),
        reporter_ip: ip === 'unknown' ? null : ip,
        reporter_user_agent: request.headers.get('user-agent'),
      })
      .select()
      .single();

    if (error) {
      console.error('Report insert error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في إرسال البلاغ' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'تم إرسال البلاغ بنجاح، شكراً لمساعدتك في الحفاظ على جودة المنصة',
      data: report,
      rate_limit: limit,
    }, { status: 201 });

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}