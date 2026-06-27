import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { headers } from 'next/headers';

// ============================================================
// 多租户 — 域名识别 & 租户配置
// ============================================================

export interface TenantConfig {
  id: string;
  subdomain: string;
  fullDomain: string;
  name: string;
  tagline: string;
  description: string;
  primaryColor: string;
  logoUrl: string;
  favicon: string;
  isActive: boolean;
  ownerName: string;
  ownerPhone: string;
  expiresAt: string | null;
}

// ---- 从请求中获取域名 ----

export async function getHostFromHeaders(): Promise<string | null> {
  const headersList = await headers();
  return headersList.get('x-forwarded-host') || headersList.get('host') || null;
}

// ---- 解析子域名 ----

export function extractSubdomain(host: string): string | null {
  // 对 localhost 不触发租户
  if (host === 'localhost' || host.startsWith('localhost:') || host.startsWith('127.0.0.1')) {
    return null;
  }
  // 提取第一个部分，如 abc.tianjia.vip → abc
  const parts = host.split('.');
  if (parts.length >= 3) {
    return parts[0];
  }
  return null;
}

// ---- 主域名 ----
// 从 .env 或 host 推断
export const MAIN_DOMAIN = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'tianjia.vip';

// ---- 从域名查询租户 ----

const tenantCache = new Map<string, TenantConfig>();

export async function getTenantByDomain(domain: string): Promise<TenantConfig | null> {
  // 缓存命中
  if (tenantCache.has(domain)) {
    return tenantCache.get(domain) || null;
  }

  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('tenants')
      .select('*')
      .eq('full_domain', domain)
      .eq('is_active', true)
      .single();

    if (error || !data) return null;

    const tenant: TenantConfig = {
      id: data.id,
      subdomain: data.subdomain,
      fullDomain: data.full_domain,
      name: data.name,
      tagline: data.tagline || '',
      description: data.description || '',
      primaryColor: data.primary_color,
      logoUrl: data.logo_url,
      favicon: data.favicon,
      isActive: data.is_active,
      ownerName: data.owner_name || '',
      ownerPhone: data.owner_phone || '',
      expiresAt: data.expires_at || null,
    };

    // 缓存 60 秒
    tenantCache.set(domain, tenant);
    setTimeout(() => tenantCache.delete(domain), 60_000);

    return tenant;
  } catch {
    return null;
  }
}

// ---- 获取默认租户（主域名 / 无匹配时） ----

export function getDefaultTenant() {
  return null; // 使用 siteConfig.ts
}

// ---- 获取所有活跃租户（管理后台用） ----

export async function getAllTenants(): Promise<TenantConfig[]> {
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from('tenants')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((t: any) => ({
      id: t.id,
      subdomain: t.subdomain,
      fullDomain: t.full_domain,
      name: t.name,
      tagline: t.tagline || '',
      description: t.description || '',
      primaryColor: t.primary_color,
      logoUrl: t.logo_url,
      favicon: t.favicon,
      isActive: t.is_active,
      ownerName: t.owner_name || '',
      ownerPhone: t.owner_phone || '',
      expiresAt: t.expires_at || null,
    }));
  } catch {
    return [];
  }
}

// ---- 创建/更新/删除租户（管理后台用） ----

export async function createTenant(input: {
  subdomain: string;
  fullDomain: string;
  name?: string;
  tagline?: string;
  description?: string;
  primaryColor?: string;
  ownerName?: string;
  ownerPhone?: string;
  expiresAt?: string;
}) {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('tenants')
    .insert({
      subdomain: input.subdomain,
      full_domain: input.fullDomain,
      name: input.name || '我的网站',
      tagline: input.tagline || '',
      description: input.description || '',
      primary_color: input.primaryColor || '#F59E0B',
      owner_name: input.ownerName || '',
      owner_phone: input.ownerPhone || '',
      expires_at: input.expiresAt || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTenant(id: string, input: Partial<{
  name: string;
  tagline: string;
  description: string;
  primaryColor: string;
  subdomain: string;
  fullDomain: string;
  isActive: boolean;
  ownerName: string;
  ownerPhone: string;
  expiresAt: string | null;
}>) {
  const admin = getSupabaseAdmin();
  const updateData: Record<string, any> = {};
  if (input.name !== undefined) updateData.name = input.name;
  if (input.tagline !== undefined) updateData.tagline = input.tagline;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.primaryColor !== undefined) updateData.primary_color = input.primaryColor;
  if (input.subdomain !== undefined) updateData.subdomain = input.subdomain;
  if (input.fullDomain !== undefined) updateData.full_domain = input.fullDomain;
  if (input.isActive !== undefined) updateData.is_active = input.isActive;
  if (input.ownerName !== undefined) updateData.owner_name = input.ownerName;
  if (input.ownerPhone !== undefined) updateData.owner_phone = input.ownerPhone;
  if (input.expiresAt !== undefined) updateData.expires_at = input.expiresAt;
  updateData.updated_at = new Date().toISOString();

  const { data, error } = await admin
    .from('tenants')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTenant(id: string) {
  const admin = getSupabaseAdmin();
  const { error } = await admin.from('tenants').delete().eq('id', id);
  if (error) throw error;
}
