import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";

interface ChannelParams {
  params: { id: string };
}

export async function POST(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();
    const body = await request.json();
    const { featured } = body;

    if (typeof featured !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Featured must be a boolean' },
        { status: 400 }
      );
    }

    // Check if channel exists and is approved
    const { data: channel, error: fetchError } = await admin
      .from('channels')
      .select('id, status, is_featured')
      .eq('id', params.id)
      .single();

    if (fetchError || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    if (channel.status !== 'approved') {
      return NextResponse.json(
        { success: false, error: 'Only approved channels can be featured' },
        { status: 400 }
      );
    }

    // Toggle featured status
    const { data: updatedChannel, error } = await admin
      .from('channels')
      .update({ is_featured: featured })
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Feature toggle error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث حالة التميز' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: featured ? 'feature_channel' : 'unfeature_channel',
      entity_type: 'channel',
      entity_id: params.id,
      new_data: { is_featured: featured },
    });

    return NextResponse.json({
      success: true,
      message: featured ? 'Channel featured successfully' : 'Channel unfeatured successfully',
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