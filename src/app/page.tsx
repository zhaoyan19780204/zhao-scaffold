import Link from 'next/link';
import { headers } from 'next/headers';
import { siteConfig } from '@/config/site';
import { getTenantByDomain, MAIN_DOMAIN } from '@/lib/tenant';
import { mergeTenantConfig } from '@/config/tenant-site';

export default async function HomePage() {
  const headersList = await headers();
  const host = headersList.get('x-tenant-domain') || headersList.get('host') || '';
  let tenant = null;

  try {
    tenant = await getTenantByDomain(host);
  } catch {}

  const config = mergeTenantConfig(tenant);
  const color = config.brand.primaryColor;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="text-6xl mb-6">🚀</div>

      <h1 className="text-4xl font-bold tracking-tight text-gray-900">{config.name}</h1>
      {config.tagline && (
        <p className="mt-3 text-lg text-gray-500">{config.tagline}</p>
      )}
      {config.description && (
        <p className="mt-2 text-sm text-gray-400 max-w-md text-center">{config.description}</p>
      )}

      <div className="mt-8 flex gap-4">
        <Link
          href="/register"
          className="rounded-xl px-6 py-3 text-sm font-medium text-white hover:opacity-90 transition-colors shadow-sm"
          style={{ backgroundColor: color }}
        >
          免费注册
        </Link>
        <Link
          href="/login"
          className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          登录
        </Link>
      </div>

      {tenant && (
        <p className="mt-8 text-xs text-gray-400">
          由 <strong>{siteConfig.name}</strong> 提供技术支持
        </p>
      )}
    </div>
  );
}
