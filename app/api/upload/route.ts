import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { validateImageFile } from "@/lib/utils/validation";
import { IMAGE_UPLOAD_LIMITS } from "@/lib/constants";
import { getClientIp } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting for uploads
    const ip = getClientIp(request);

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = formData.get('folder') as string || 'channels';

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const admin = getAdminClient();

    // Generate unique filename
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await admin.storage
      .from('channel-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Image upload error:', uploadError);
      return NextResponse.json(
        { success: false, error: 'فشل في رفع الصورة' },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: urlData } = admin.storage.from('channel-images').getPublicUrl(filePath);

    return NextResponse.json({
      success: true,
      data: {
        url: urlData.publicUrl,
        path: filePath,
        filename: fileName,
        size: file.size,
        type: file.type,
      },
    });
  } catch (error) {
    console.error('Upload API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    if (!path) {
      return NextResponse.json(
        { success: false, error: 'Path parameter required' },
        { status: 400 }
      );
    }

    const admin = getAdminClient();

    const { error } = await admin.storage.from('channel-images').remove([path]);

    if (error) {
      console.error('Delete image error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في حذف الصورة' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Image deleted successfully',
    });
  } catch (error) {
    console.error('Delete API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}