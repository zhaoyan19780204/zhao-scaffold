import { NextRequest, NextResponse } from 'next/server';
import { getAllTenants, createTenant } from '@/lib/tenant';
import { requireAdmin } from '@/lib/auth/admin-guard';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const tenants = await getAllTenants();
    return NextResponse.json({ success: true, data: tenants });
  } catch (err: unknown) {
    return NextResponse.json({ success: false, error: '获取租户列表失败' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const result = await createTenant(body);
    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    return NextResponse.json({ success: false, error: '创建租户失败' }, { status: 500 });
  }
}
