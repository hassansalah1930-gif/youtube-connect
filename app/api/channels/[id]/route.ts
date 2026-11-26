import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { validateYouTubeUrl, extractYouTubeChannelId } from "@/lib/utils/youtube";
import { validateImageFile } from "@/lib/utils/validation";
import { channelSubmissionLimiter, getClientIp } from "@/lib/utils/rate-limit";
import { IMAGE_UPLOAD_LIMITS } from "@/lib/constants";

interface ChannelParams {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();

    const { data: channel, error } = await admin
      .from('channels')
      .select(`
        *,
        categories (id, name_ar, name_en, slug, icon)
      `)
      .eq('id', params.id)
      .single();

    if (error || !channel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Only return approved channels for public API
    if (channel.status !== 'approved') {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Increment view count
    await admin.rpc('increment_channel_view', { channel_uuid: params.id });

    return NextResponse.json({
      success: true,
      data: channel,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: ChannelParams) {
  try {
    const admin = getAdminClient();
    const body = await request.json();

    // Check if channel exists
    const { data: existingChannel, error: fetchError } = await admin
      .from('channels')
      .select('*')
      .eq('id', params.id)
      .single();

    if (fetchError || !existingChannel) {
      return NextResponse.json(
        { success: false, error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Validate URL if provided
    if (body.channel_url && body.channel_url !== existingChannel.channel_url) {
      const urlValidation = validateYouTubeUrl(body.channel_url);
      if (!urlValidation.valid) {
        return NextResponse.json(
          { success: false, error: urlValidation.error, errors: { channel_url: [urlValidation.error || 'Invalid URL'] } },
          { status: 400 }
        );
      }

      // Check for duplicate
      const { data: duplicate } = await admin
        .from('channels')
        .select('id')
        .eq('channel_url', body.channel_url)
        .neq('id', params.id)
        .maybeSingle();

      if (duplicate) {
        return NextResponse.json(
          { success: false, error: 'هذا الرابط مستخدم بقناة أخرى', errors: { channel_url: ['هذا الرابط مستخدم بقناة أخرى'] } },
          { status: 409 }
        );
      }
    }

    // Extract YouTube channel ID if URL changed
    let youtubeChannelId = existingChannel.channel_id;
    if (body.channel_url) {
      youtubeChannelId = extractYouTubeChannelId(body.channel_url) || youtubeChannelId;
    }

    // Prepare updates
    const updates: Record<string, any> = {
      ...body,
      channel_id: youtubeChannelId,
    };

    // Remove fields that shouldn't be updated directly
    delete updates.id;
    delete updates.created_at;
    delete updates.updated_at;
    delete updates.image_path; // Handle separately
    delete updates.categories; // Don't update joined data

    const { data: channel, error } = await admin
      .from('channels')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Update error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث القناة' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: channel,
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

    // Check if channel exists
    const { data: channel, error: fetchError } = await admin
      .from('channels')
      .select('image_path')
      .eq('id', params.id)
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
      .eq('id', params.id);

    if (error) {
      console.error('Delete error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في حذف القناة' },
        { status: 500 }
      );
    }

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