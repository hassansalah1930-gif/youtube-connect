import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { validateChannelSubmission, channelSubmissionSchema } from "@/lib/utils/validation";
import { validateYouTubeUrl, extractYouTubeChannelId } from "@/lib/utils/youtube";
import { channelSubmissionLimiter, channelSubmissionHourlyLimiter, getClientIp } from "@/lib/utils/rate-limit";
import { IMAGE_UPLOAD_LIMITS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const admin = getAdminClient();
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = Math.min(parseInt(searchParams.get('per_page') || '12', 10), 50);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const country = searchParams.get('country') || '';
    const language = searchParams.get('language') || '';
    const sort = searchParams.get('sort') || 'newest';
    const featured = searchParams.get('featured') === 'true';
    const status = searchParams.get('status') || 'approved';

    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let query = admin
      .from('channels')
      .select(`
        *,
        categories (id, name_ar, name_en, slug)
      `, { count: 'exact' })
      .eq('status', status);

    if (featured) {
      query = query.eq('is_featured', true);
    }

    if (search) {
      query = query.or(`channel_name.ilike.%${search}%,description.ilike.%${search}%,owner_name.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('categories.slug', category);
    }

    if (country) {
      query = query.eq('country', country);
    }

    if (language) {
      query = query.eq('language', language);
    }

    // Apply sorting
    switch (sort) {
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'az':
        query = query.order('channel_name', { ascending: true });
        break;
      case 'za':
        query = query.order('channel_name', { ascending: false });
        break;
      case 'featured':
        query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
        break;
      default: // newest
        query = query.order('created_at', { ascending: false });
    }

    query = query.range(from, to);

    const { data: channels, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch channels' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: channels || [],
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

    const dailyLimit = await channelSubmissionLimiter.check(ip);
    if (!dailyLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'تم تجاوز الحد اليومي لإضافة القنوات. يرجى المحاولة غداً.',
          rate_limit: dailyLimit,
        },
        { status: 429 }
      );
    }

    const hourlyLimit = await channelSubmissionHourlyLimiter.check(ip);
    if (!hourlyLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'تم تجاوز الحد الساعي لإضافة القنوات. يرجى الانتظار قليلاً.',
          rate_limit: hourlyLimit,
        },
        { status: 429 }
      );
    }

    // Parse form data
    const formData = await request.formData();

    const channelData = {
      channel_name: formData.get('channel_name') as string,
      channel_url: formData.get('channel_url') as string,
      description: formData.get('description') as string,
      category_id: formData.get('category_id') as string,
      owner_name: formData.get('owner_name') as string,
      country: formData.get('country') as string,
      language: formData.get('language') as string,
      email: formData.get('email') as string || null,
      whatsapp: formData.get('whatsapp') as string || null,
      facebook_url: formData.get('facebook_url') as string || null,
      instagram_url: formData.get('instagram_url') as string || null,
      twitter_url: formData.get('twitter_url') as string || null,
      tiktok_url: formData.get('tiktok_url') as string || null,
      website_url: formData.get('website_url') as string || null,
    };

    // Validate input
    const validation = await validateChannelSubmission(channelData);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', errors: validation.errors },
        { status: 400 }
      );
    }

    const validatedData = validation.data!;

    // Additional YouTube URL validation
    const urlValidation = validateYouTubeUrl(validatedData.channel_url);
    if (!urlValidation.valid) {
      return NextResponse.json(
        { success: false, error: urlValidation.error, errors: { channel_url: [urlValidation.error || 'Invalid URL'] } },
        { status: 400 }
      );
    }

    const admin = getAdminClient();

    // Check for duplicate channel URL
    const { data: existingChannel } = await admin
      .from('channels')
      .select('id')
      .eq('channel_url', validatedData.channel_url)
      .maybeSingle();

    if (existingChannel) {
      return NextResponse.json(
        {
          success: false,
          error: 'هذه القناة مسجلة مسبقاً في المنصة',
          errors: { channel_url: ['هذه القناة مسجلة مسبقاً في المنصة'] }
        },
        { status: 409 }
      );
    }

    // Extract YouTube channel ID
    const youtubeChannelId = extractYouTubeChannelId(validatedData.channel_url);

    // Handle image upload if provided
    let imageUrl: string | null = null;
    let imagePath: string | null = null;
    const imageFile = formData.get('image') as File | null;

    if (imageFile && imageFile.size > 0) {
      // Validate image
      const imageValidation = validateImageFile(imageFile);
      if (!imageValidation.valid) {
        return NextResponse.json(
          { success: false, error: imageValidation.error, errors: { image: [imageValidation.error || 'Invalid image'] } },
          { status: 400 }
        );
      }

      // Generate unique filename
      const fileExt = imageFile.name.split('.').pop()?.toLowerCase();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `channels/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await admin.storage
        .from('channel-images')
        .upload(filePath, imageFile, {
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
      imageUrl = urlData.publicUrl;
      imagePath = filePath;
    }

    // Insert channel
    const { data: channel, error: insertError } = await admin
      .from('channels')
      .insert({
        ...validatedData,
        channel_id: youtubeChannelId,
        image_url: imageUrl,
        image_path: imagePath,
        status: 'pending',
      })
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      // Clean up uploaded image if insert failed
      if (imagePath) {
        await admin.storage.from('channel-images').remove([imagePath]);
      }
      return NextResponse.json(
        { success: false, error: 'فشل في حفظ القناة' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'تم إرسال قناتك بنجاح، وستظهر في المنصة بعد مراجعتها (عادة خلال 24-48 ساعة).',
      data: { id: channel.id },
      rate_limit: dailyLimit,
    }, { status: 201 });

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}