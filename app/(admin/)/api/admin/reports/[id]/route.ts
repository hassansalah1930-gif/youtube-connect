import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";

interface ReportParams {
  params: { id: string };
}

export async function PATCH(request: NextRequest, { params }: ReportParams) {
  try {
    const admin = getAdminClient();
    const body = await request.json();
    const { status, admin_notes } = body;

    if (!status) {
      return NextResponse.json(
        { success: false, error: 'Status is required' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'reviewed', 'resolved', 'dismissed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Check if report exists
    const { data: report, error: fetchError } = await admin
      .from('reports')
      .select('id')
      .eq('id', params.id)
      .single();

    if (fetchError || !report) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      );
    }

    // Update report
    const updates: Record<string, any> = { status };
    if (admin_notes) updates.admin_notes = admin_notes;
    if (status !== 'pending') {
      updates.reviewed_at = new Date().toISOString();
    }

    const { data: updatedReport, error } = await admin
      .from('reports')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Report update error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث البلاغ' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'update_report',
      entity_type: 'report',
      entity_id: params.id,
      new_data: updates,
    });

    return NextResponse.json({
      success: true,
      data: updatedReport,
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: ReportParams) {
  try {
    const admin = getAdminClient();

    const { error } = await admin
      .from('reports')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Report delete error:', error);
      return NextResponse.json(
        { success: false, error: 'فشل في حذف البلاغ' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'delete_report',
      entity_type: 'report',
      entity_id: params.id,
    });

    return NextResponse.json({
      success: true,
      message: 'Report deleted successfully',
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}