import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";

interface ChannelParams {
  params: { id: string };
}

export async function POST(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();

    // Check if channel exists
    const { data: channel, error: fetchError } = await admin
      .from('channels')
      .select('id, status')
      .eq('id', params.id)
      .single();

    if (fetchError || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    if (channel.status === 'approved') {
      return NextResponse.json(
        { success: false, error: 'Channel is already approved' },
        { status: 400 }
      );
    }

    // Approve channel
    const { data: updatedChannel, error } = await admin
      .from('channels')
      .update({
        status: 'approved',
        reviewed_at: new Date().toISOString(),
        rejection_reason: null,
      })
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Approve error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في الموافقة على القناة' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'approve_channel',
      entity_type: 'channel',
      entity_id: params.id,
      new_data: { status: 'approved' },
    });

    return NextResponse.json({
      success: true,
      message: 'Channel approved successfully',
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