import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { siteSettingSchema } from "@/lib/utils/validation";

export async function GET(request: NextRequest) {
  try {
    const admin = getAdminClient();
    const { searchParams } = new URL(request.url);
    const publicOnly = searchParams.get('public') === 'true';

    let query = admin.from('site_settings').select('*').order('setting_key');

    if (publicOnly) {
      query = query.eq('is_public', true);
    }

    const { data: settings, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch settings' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: settings || [],
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = getAdminClient();
    const body = await request.json();
    const { updates } = body; // Array of { key, value }

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Updates array required' },
        { status: 400 }
      );
    }

    // Validate each update
    for (const update of updates) {
      const validation = siteSettingSchema.partial().safeParse(update);
      if (!validation.success) {
        return NextResponse.json(
          { success: false, error: 'Validation failed', errors: validation.error.flatten().fieldErrors },
          { status: 400 }
        );
      }
    }

    // Bulk update
    const results = await Promise.all(
      updates.map(({ key, value }) =>
        admin.from('site_settings')
          .update({ setting_value: value })
          .eq('setting_key', key)
      )
    );

    const errors = results.filter(r => r.error).map(r => r.error);
    if (errors.length > 0) {
      console.error('Bulk update errors:', errors);
      return NextResponse.json(
        { success: false, error: 'فشل في تحديث بعض الإعدادات' },
        { status: 500 }
      );
    }

    // Log audit
    await admin.from('audit_logs').insert({
      action: 'bulk_update_settings',
      entity_type: 'setting',
      new_data: { updates },
    });

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}