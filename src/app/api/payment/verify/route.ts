import { NextRequest, NextResponse } from 'next/server';
import { getPayment } from '@/lib/payment/service';
import { getCurrentUser } from '@/lib/auth/service';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
    }

    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ success: false, error: '缺少 orderId' }, { status: 400 });
    }

    const payment = await getPayment(orderId);
    if (!payment) {
      return NextResponse.json({ success: false, error: '订单不存在' }, { status: 404 });
    }

    if (payment.user_id !== user.id) {
      return NextResponse.json({ success: false, error: '无权访问' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: { status: payment.status },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '查询失败';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
