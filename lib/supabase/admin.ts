// YouTube Connect - Supabase Admin Client (Service Role)
// This file creates a Supabase client with service role key for admin operations
// ONLY use this in Server Components, Server Actions, or API Routes
// NEVER expose this client to the browser/client-side code

import { createClient } from '@supabase/supabase-js';

let adminClient: ReturnType<typeof createClient> | null = null;

export function createAdminClient() {
  if (!adminClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      throw new Error('Missing Supabase admin credentials. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    }

    adminClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return adminClient;
}

// Helper to get admin client with error handling
export function getAdminClient() {
  try {
    return createAdminClient();
  } catch (error) {
    console.error('Failed to create admin client:', error);
    throw new Error('Admin client initialization failed');
  }
}

// Type-safe admin operations
export const adminDb = {
  // Channels
  channels: {
    async getAll(filters?: {
      status?: string;
      category_id?: string;
      country?: string;
      language?: string;
      is_featured?: boolean;
      search?: string;
      page?: number;
      per_page?: number;
    }) {
      const client = getAdminClient();
      let query = client.from('channels').select(`
        *,
        categories (id, name_ar, name_en, slug)
      `, { count: 'exact' });

      if (filters?.status) query = query.eq('status', filters.status);
      if (filters?.category_id) query = query.eq('category_id', filters.category_id);
      if (filters?.country) query = query.eq('country', filters.country);
      if (filters?.language) query = query.eq('language', filters.language);
      if (filters?.is_featured !== undefined) query = query.eq('is_featured', filters.is_featured);
      if (filters?.search) {
        query = query.or(`channel_name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,owner_name.ilike.%${filters.search}%`);
      }

      const page = filters?.page || 1;
      const per_page = filters?.per_page || 20;
      const from = (page - 1) * per_page;
      const to = from + per_page - 1;

      query = query.order('created_at', { ascending: false }).range(from, to);

      const { data, error, count } = await query;
      if (error) throw error;

      return {
        data: data || [],
        total_count: count || 0,
        page,
        per_page,
        total_pages: Math.ceil((count || 0) / per_page),
      };
    },

    async getById(id: string) {
      const client = getAdminClient();
      const { data, error } = await client
        .from('channels')
        .select(`
          *,
          categories (id, name_ar, name_en, slug)
        `)
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },

    async approve(id: string, adminId?: string) {
      const client = getAdminClient();
      const { data, error } = await client
        .from('channels')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: adminId || null,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async reject(id: string, reason: string, adminId?: string) {
      const client = getAdminClient();
      const { data, error } = await client
        .from('channels')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          reviewed_at: new Date().toISOString(),
          reviewed_by: adminId || null,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async feature(id: string, isFeatured: boolean) {
      const client = getAdminClient();
      const { data, error } = await client
        .from('channels')
        .update({ is_featured: isFeatured })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async update(id: string, updates: Partial<{
      channel_name: string;
      description: string;
      category_id: string;
      image_url: string;
      owner_name: string;
      country: string;
      language: string;
      email: string;
      whatsapp: string;
      facebook_url: string;
      instagram_url: string;
      twitter_url: string;
      tiktok_url: string;
      website_url: string;
    }>) {
      const client = getAdminClient();
      const { data, error } = await client
        .from('channels')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async delete(id: string) {
      const client = getAdminClient();
      const { error } = await client.from('channels').delete().eq('id', id);
      if (error) throw error;
      return true;
    },

    async getStats() {
      const client = getAdminClient();
      const { data, error } = await client.rpc('get_approved_channels_count');
      if (error) throw error;

      const { data: pendingData, error: pendingError } = await client.rpc('get_pending_channels_count');
      if (pendingError) throw pendingError;

      const { count: featuredCount } = await client
        .from('channels')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'approved')
        .eq('is_featured', true);

      return {
        total_published: data || 0,
        pending_review: pendingData || 0,
        featured: featuredCount || 0,
        rejected: 0, // Would need another query
      };
    },
  },

  // Categories
  categories: {
    async getAll(activeOnly = false) {
      const client = getAdminClient();
      let query = client.from('categories').select('*').order('display_order', { ascending: true });
      if (activeOnly) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    async getById(id: string) {
      const client = getAdminClient();
      const { data, error } = await client.from('categories').select('*').eq('id', id).single();
      if (error) throw error;
      return data;
    },

    async create(category: {
      name_ar: string;
      name_en: string;
      slug: string;
      description_ar?: string;
      description_en?: string;
      icon?: string;
      display_order?: number;
    }) {
      const client = getAdminClient();
      const { data, error } = await client.from('categories').insert(category).select().single();
      if (error) throw error;
      return data;
    },

    async update(id: string, updates: Partial<{
      name_ar: string;
      name_en: string;
      slug: string;
      description_ar: string;
      description_en: string;
      icon: string;
      display_order: number;
      is_active: boolean;
    }>) {
      const client = getAdminClient();
      const { data, error } = await client.from('categories').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },

    async delete(id: string) {
      const client = getAdminClient();
      const { error } = await client.from('categories').delete().eq('id', id);
      if (error) throw error;
      return true;
    },
  },

  // Reports
  reports: {
    async getAll(filters?: {
      status?: string;
      channel_id?: string;
      page?: number;
      per_page?: number;
    }) {
      const client = getAdminClient();
      let query = client.from('reports').select(`
        *,
        channels (id, channel_name, channel_url, status)
      `, { count: 'exact' });

      if (filters?.status) query = query.eq('status', filters.status);
      if (filters?.channel_id) query = query.eq('channel_id', filters.channel_id);

      const page = filters?.page || 1;
      const per_page = filters?.per_page || 25;
      const from = (page - 1) * per_page;
      const to = from + per_page - 1;

      query = query.order('created_at', { ascending: false }).range(from, to);

      const { data, error, count } = await query;
      if (error) throw error;

      return {
        data: data || [],
        total_count: count || 0,
        page,
        per_page,
        total_pages: Math.ceil((count || 0) / per_page),
      };
    },

    async updateStatus(id: string, status: string, adminNotes?: string, adminId?: string) {
      const client = getAdminClient();
      const updates: Record<string, any> = { status };
      if (adminNotes) updates.admin_notes = adminNotes;
      if (adminId) {
        updates.reviewed_by = adminId;
        updates.reviewed_at = new Date().toISOString();
      }

      const { data, error } = await client
        .from('reports')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async getStats() {
      const client = getAdminClient();
      const { count: pending } = await client
        .from('reports')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      const { count: total } = await client
        .from('reports')
        .select('*', { count: 'exact', head: true });

      return { pending: pending || 0, total: total || 0 };
    },
  },

  // Site Settings
  settings: {
    async getAll(publicOnly = false) {
      const client = getAdminClient();
      let query = client.from('site_settings').select('*').order('setting_key');
      if (publicOnly) query = query.eq('is_public', true);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    async getByKey(key: string) {
      const client = getAdminClient();
      const { data, error } = await client.from('site_settings').select('*').eq('setting_key', key).single();
      if (error) throw error;
      return data;
    },

    async update(key: string, value: any) {
      const client = getAdminClient();
      const { data, error } = await client
        .from('site_settings')
        .update({ setting_value: value })
        .eq('setting_key', key)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async bulkUpdate(updates: { key: string; value: any }[]) {
      const client = getAdminClient();
      const results = await Promise.all(
        updates.map(({ key, value }) =>
          client.from('site_settings').update({ setting_value: value }).eq('setting_key', key)
        )
      );
      const errors = results.filter(r => r.error).map(r => r.error);
      if (errors.length > 0) throw errors[0];
      return true;
    },
  },

  // FAQ
  faq: {
    async getAll(activeOnly = false) {
      const client = getAdminClient();
      let query = client.from('faq').select('*').order('display_order', { ascending: true });
      if (activeOnly) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    async getById(id: string) {
      const client = getAdminClient();
      const { data, error } = await client.from('faq').select('*').eq('id', id).single();
      if (error) throw error;
      return data;
    },

    async create(faq: {
      question_ar: string;
      answer_ar: string;
      question_en: string;
      answer_en: string;
      category?: string;
      display_order?: number;
    }) {
      const client = getAdminClient();
      const { data, error } = await client.from('faq').insert(faq).select().single();
      if (error) throw error;
      return data;
    },

    async update(id: string, updates: Partial<{
      question_ar: string;
      answer_ar: string;
      question_en: string;
      answer_en: string;
      category: string;
      display_order: number;
      is_active: boolean;
    }>) {
      const client = getAdminClient();
      const { data, error } = await client.from('faq').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },

    async delete(id: string) {
      const client = getAdminClient();
      const { error } = await client.from('faq').delete().eq('id', id);
      if (error) throw error;
      return true;
    },
  },

  // Storage
  storage: {
    async uploadChannelImage(file: File, channelId: string): Promise<string> {
      const client = getAdminClient();
      const fileExt = file.name.split('.').pop();
      const fileName = `${channelId}-${Date.now()}.${fileExt}`;
      const filePath = `channels/${fileName}`;

      const { error } = await client.storage
        .from('channel-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      const { data } = client.storage.from('channel-images').getPublicUrl(filePath);
      return data.publicUrl;
    },

    async deleteChannelImage(imagePath: string) {
      const client = getAdminClient();
      const { error } = await client.storage.from('channel-images').remove([imagePath]);
      if (error) throw error;
      return true;
    },
  },
};