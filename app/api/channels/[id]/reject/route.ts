import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";

interface ChannelParams {
  params: { id: string };
}

export async function POST(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();
    const body = await request.json();
    const { reason } = body;

    if (!reason || !reason.trim()) {
      return NextResponse.json(
        { success: false, error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    // Check if channel exists
    const { data: channel, error: fetchError } = await admin
      .from('channels')
      .select('id, status, image_path')
      .eq('id', params.id)
      .single();

    if (fetchError || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Reject channel
    const { data: updatedChannel, error } = await admin
      .from('channels')
      .update({
        status: 'rejected',
        rejection_reason: reason.trim(),
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Reject error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في رفض القناة' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'reject_channel',
      entity_type: 'channel',
      entity_id: params.id,
      new_data: { status: 'rejected', rejection_reason: reason.trim() },
    });

    return NextResponse.json({
      success: true,
      message: 'Channel rejected successfully',
      data: updatedChannel,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}