import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";

interface ChannelParams {
  params: { id: string; action: string };
}

export async function POST(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();
    const { id, action } = params;
    const body = await request.json();

    // Check if channel exists
    const { data: channel, error: fetchError } = await admin
      .from('channels')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    let result: any = null;
    let error: any = null;

    switch (action) {
      case 'approve':
        if (channel.status === 'approved') {
          return NextResponse.json(
            { success: false, error: 'Channel is already approved' },
            { status: 400 }
          );
        }
        ({ data: result, error } = await admin
          .from('channels')
          .update({
            status: 'approved',
            reviewed_at: new Date().toISOString(),
            rejection_reason: null,
          })
          .eq('id', id)
          .select()
          .single());
        break;

      case 'reject':
        const { reason } = body;
        if (!reason || !reason.trim()) {
          return NextResponse.json(
            { success: false, error: 'Rejection reason is required' },
            { status: 400 }
          );
        }
        ({ data: result, error } = await admin
          .from('channels')
          .update({
            status: 'rejected',
            rejection_reason: reason.trim(),
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', id)
          .select()
          .single());
        break;

      case 'feature':
        if (channel.status !== 'approved') {
          return NextResponse.json(
            { success: false, error: 'Only approved channels can be featured' },
            { status: 400 }
          );
        }
        ({ data: result, error } = await admin
          .from('channels')
          .update({ is_featured: true })
          .eq('id', id)
          .select()
          .single());
        break;

      case 'unfeature':
        ({ data: result, error } = await admin
          .from('channels')
          .update({ is_featured: false })
          .eq('id', id)
          .select()
          .single());
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }

    if (error) {
      console.error(`${action} error:`, error);
      return NextResponse.json(
        { success: false, error: `فشل في ${action === 'approve' ? 'الموافقة' : action === 'reject' ? 'الرفض' : action === 'feature' ? 'التميز' : 'إلغاء التميز'}` },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: `${action}_channel`,
      entity_type: 'channel',
      entity_id: id,
      new_data: { status: channel.status, is_featured: channel.is_featured, ...body },
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();
    const { id } = params;

    // Check if channel exists
    const { data: channel, error: fetchError } = await admin
      .from('channels')
      .select('image_path')
      .eq('id', id)
      .single();

    if (fetchError || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Delete image from storage if exists
    if (channel.image_path) {
      await admin.storage.from('channel-images').remove([channel.image_path]);
    }

    // Delete channel (cascades to reports)
    const { error } = await admin
      .from('channels')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في حذف القناة' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'delete_channel',
      entity_type: 'channel',
      entity_id: id,
    });

    return NextResponse.json({
      success: true,
      message: 'Channel deleted successfully',
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}