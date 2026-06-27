import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/service';
import { getPayment, getPlanById } from '@/lib/payment/service';
import { createNativeOrder } from '@/lib/payment/wechat';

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
      return NextResponse.json({ success: false, error: '支付记录不存在' }, { status: 404 });
    }
    if (payment.user_id !== user.id) {
      return NextResponse.json({ success: false, error: '无权访问' }, { status: 403 });
    }
    if (payment.status !== 'pending') {
      return NextResponse.json({ success: false, error: '支付状态不正确' }, { status: 400 });
    }

    const plan = getPlanById(payment.plan_id);
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    const outTradeNo = orderId.replace(/-/g, '');
    const amountTotal = Math.round(Number(payment.amount) * 100);

    const { code_url } = await createNativeOrder({
      description: plan?.name || '会员订阅',
      outTradeNo,
      amountTotal,
      notifyUrl: `${baseUrl}/api/payment/wechat/notify`,
    });

    return NextResponse.json({ success: true, data: { codeUrl: code_url } });
  } catch (err: unknown) {
    console.error('[WeChat Native] 下单失败:', err instanceof Error ? err.message : err);
    return NextResponse.json({ success: false, error: '下单失败' }, { status: 502 });
  }
}
