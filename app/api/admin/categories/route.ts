import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { categorySchema } from "@/lib/utils/validation";

export async function GET(request: NextRequest) {
  try {
    const admin = getAdminClient();
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    let query = admin.from('categories').select('*').order('display_order', { ascending: true });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data: categories, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch categories' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: categories || [],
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
    const admin = getAdminClient();
    const body = await request.json();

    // Validate input
    const validation = categorySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Check for duplicate slug
    const { data: existing } = await admin
      .from('categories')
      .select('id')
      .eq('slug', validation.data.slug)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'هذا المعرّف مستخدم بالفعل', errors: { slug: ['هذا المعرّف مستخدم بالفعل'] } },
        { status: 409 }
      );
    }

    const { data: category, error } = await admin
      .from('categories')
      .insert(validation.data)
      .select()
      .single();

    if (error) {
      console.error('Insert error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في إنشاء التصنيف' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'create_category',
      entity_type: 'category',
      entity_id: category.id,
      new_data: validation.data,
    });

    return NextResponse.json({
      success: true,
      data: category,
    }, { status: 201 });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}