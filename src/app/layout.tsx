import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { siteConfig } from '@/config/site';
import { validateEnv } from '@/config/env';
import { TenantProvider } from '@/lib/tenant-context';
import { getTenantByDomain, type TenantConfig } from '@/lib/tenant';
import '@/app/globals.css';

validateEnv();

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const tenant = await resolveTenant(headersList);

  if (tenant) {
    return {
      title: { default: tenant.name, template: `%s | ${tenant.name}` },
      description: tenant.tagline || tenant.description || tenant.name,
    };
  }

  return {
    title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
    description: siteConfig.description || siteConfig.tagline || siteConfig.name,
  };
}

async function resolveTenant(headersList: Headers): Promise<TenantConfig | null> {
  try {
    const domain = headersList.get('x-tenant-domain') || headersList.get('host') || '';
    if (!domain) return null;
    return await getTenantByDomain(domain);
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const tenant = await resolveTenant(headersList);

  const name = tenant?.name || siteConfig.name;
  const primaryColor = tenant?.primaryColor || siteConfig.brand.primaryColor;

  return (
    <html lang="zh-CN">
      <head>
        {tenant && (
          <>
            <link rel="icon" href={tenant.favicon} />
            <link rel="shortcut icon" href={tenant.favicon} />
          </>
        )}
      </head>
      <body
        className="bg-gray-200 antialiased flex justify-center"
        style={{ '--primary': primaryColor } as React.CSSProperties}
      >
        <TenantProvider tenant={tenant}>
          <div data-phone-frame>{children}</div>
        </TenantProvider>
      </body>
    </html>
  );
}
