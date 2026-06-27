import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/service';
import { getUserPayments } from '@/lib/db/payments';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
    }

    const orders = await getUserPayments(user.id);
    return NextResponse.json({ success: true, data: orders });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '查询失败';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
