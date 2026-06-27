/**
 * 多租户站点配置融合
 * 如果当前域名匹配租户，则用租户配置覆盖 siteConfig
 */

import { siteConfig } from '@/config/site';

export function mergeTenantConfig(tenant: {
  name?: string;
  tagline?: string;
  description?: string;
  primaryColor?: string;
  logoUrl?: string;
} | null) {
  if (!tenant) return siteConfig;

  return {
    ...siteConfig,
    name: tenant.name || siteConfig.name,
    tagline: tenant.tagline || siteConfig.tagline,
    description: tenant.description || siteConfig.description,
    brand: {
      ...siteConfig.brand,
      primaryColor: tenant.primaryColor || siteConfig.brand.primaryColor,
      logo: tenant.logoUrl || siteConfig.brand.logo,
    },
  };
}
