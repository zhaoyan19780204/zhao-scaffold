import { NextRequest, NextResponse } from 'next/server';
import { createPaymentOrder } from '@/lib/payment/service';
import { getCurrentUser } from '@/lib/auth/service';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
    }

    const { planId, provider } = await req.json();
    if (!planId || !provider) {
      return NextResponse.json({ success: false, error: '缺少参数' }, { status: 400 });
    }

    const { orderId } = await createPaymentOrder({
      userId: user.id,
      planId,
      provider,
    });

    return NextResponse.json({ success: true, data: { orderId } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '创建订单失败';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
