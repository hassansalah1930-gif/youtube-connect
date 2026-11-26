import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { faqSchema } from "@/lib/utils/validation";

interface FAQParams {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: FAQParams) {
  try {
    const admin = getAdminClient();

    const { data: faq, error } = await admin
      .from('faq')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !faq) {
      return NextResponse.json(
        { success: false, error: 'FAQ not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: FAQParams) {
  try {
    const admin = getAdminClient();
    const body = await request.json();

    // Check if FAQ exists
    const { data: existingFaq, error: fetchError } = await admin
      .from('faq')
      .select('*')
      .eq('id', params.id)
      .single();

    if (fetchError || !existingFaq) {
      return NextResponse.json(
        { success: false, error: 'FAQ not found' },
        { status: 404 }
      );
    }

    // Validate input (partial)
    const validation = faqSchema.partial().safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { data: faq, error } = await admin
      .from('faq')
      .update(validation.data)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Update error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث السؤال' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'update_faq',
      entity_type: 'faq',
      entity_id: params.id,
      old_data: existingFaq,
      new_data: validation.data,
    });

    return NextResponse.json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: FAQParams) {
  try {
    const admin = getAdminClient();

    const { error } = await admin
      .from('faq')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Delete error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في حذف السؤال' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'delete_faq',
      entity_type: 'faq',
      entity_id: params.id,
    });

    return NextResponse.json({
      success: true,
      message: 'FAQ deleted successfully',
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}