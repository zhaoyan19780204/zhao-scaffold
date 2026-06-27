import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * Middleware 功能：
 * 1. Supabase Session 刷新
 * 2. 多租户域名识别 → x-tenant 请求头
 */

const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password', '/api/auth', '/_next'];

function isPublicPath(path: string): boolean {
  return publicPaths.some(p => path.startsWith(p));
}

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // ---- Supabase Session 处理 ----
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          for (const { name, value, options } of cookiesToSet) {
            req.cookies.set(name, value);
            res.cookies.set(name, value, options);
          }
        },
      },
    });
    await supabase.auth.getUser();
  }

  // ---- 多租户域名识别 ----
  const host = req.headers.get('host') || '';
  const subdomain = extractSubdomain(host);

  if (subdomain) {
    res.headers.set('x-tenant-subdomain', subdomain);
    res.headers.set('x-tenant-domain', host);
  }

  return res;
}

function extractSubdomain(host: string): string | null {
  if (host === 'localhost' || host.startsWith('localhost:') || host.startsWith('127.0.0.1')) {
    return null;
  }
  const parts = host.split(':')[0].split('.');
  if (parts.length >= 3) {
    return parts[0];
  }
  return null;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
