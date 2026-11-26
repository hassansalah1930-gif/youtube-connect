import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { categorySchema } from "@/lib/utils/validation";

interface CategoryParams {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: CategoryParams) {
  try {
    const admin = getAdminClient();

    const { data: category, error } = await admin
      .from('categories')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !category) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: CategoryParams) {
  try {
    const admin = getAdminClient();
    const body = await request.json();

    // Check if category exists
    const { data: existingCategory, error: fetchError } = await admin
      .from('categories')
      .select('*')
      .eq('id', params.id)
      .single();

    if (fetchError || !existingCategory) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    // Validate input (partial)
    const validation = categorySchema.partial().safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Check for duplicate slug if changed
    if (validation.data.slug && validation.data.slug !== existingCategory.slug) {
      const { data: duplicate } = await admin
        .from('categories')
        .select('id')
        .eq('slug', validation.data.slug)
        .neq('id', params.id)
        .maybeSingle();

      if (duplicate) {
        return NextResponse.json(
          { success: false, error: 'هذا المعرّف مستخدم بالفعل', errors: { slug: ['هذا المعرّف مستخدم بالفعل'] } },
          { status: 409 }
        );
      }
    }

    const { data: category, error } = await admin
      .from('categories')
      .update(validation.data)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Update error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث التصنيف' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'update_category',
      entity_type: 'category',
      entity_id: params.id,
      old_data: existingCategory,
      new_data: validation.data,
    });

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: CategoryParams) {
  try {
    const admin = getAdminClient();

    // Check if category has channels
    const { count } = await admin
      .from('channels')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', params.id);

    if (count && count > 0) {
      return NextResponse.json(
        { success: false, error: 'لا يمكن حذف تصنيف يحتوي على قنوات' },
        { status: 400 }
      );
    }

    const { error } = await admin
      .from('categories')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Delete error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في حذف التصنيف' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'delete_category',
      entity_type: 'category',
      entity_id: params.id,
    });

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}