import { NextRequest, NextResponse } from 'next/server';
import { updateTenant, deleteTenant } from '@/lib/tenant';
import { requireAdmin } from '@/lib/auth/admin-guard';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  try {
    const body = await req.json();
    const result = await updateTenant(id, body);
    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    return NextResponse.json({ success: false, error: '更新租户失败' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  try {
    await deleteTenant(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ success: false, error: '删除租户失败' }, { status: 500 });
  }
}
