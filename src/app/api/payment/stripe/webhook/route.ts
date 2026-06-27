import { NextRequest, NextResponse } from 'next/server';
import { verifyStripeWebhook } from '@/lib/payment/stripe';
import { completePayment, activateSubscription } from '@/lib/payment/service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature') || '';

    // 1. 强制验签
    const rawEvent = await verifyStripeWebhook(body, signature);

    // 2. 仅处理 checkout.session.completed
    if (rawEvent.type !== 'checkout.session.completed') {
      return new NextResponse('OK', { status: 200 });
    }

    const event = rawEvent as unknown as {
      type: string;
      data: { object: { id: string; metadata?: Record<string, string> } };
    };
    const session = event.data.object;
    const orderId = session.metadata?.orderId || '';
    const transactionId = session.id || '';

    if (!orderId) {
      return new NextResponse('OK', { status: 200 });
    }

    // 3. 原子更新订单状态（防竞态）
    const payment = await completePayment(orderId, transactionId);
    if (!payment) {
      return new NextResponse('OK', { status: 200 });
    }

    // 4. 激活订阅
    await activateSubscription(payment.user_id, payment.plan_id);

    return new NextResponse('OK', { status: 200 });
  } catch (err) {
    console.error('[Stripe Webhook] 处理失败:', err instanceof Error ? err.message : err);
    return new NextResponse('Webhook Error', { status: 400 });
  }
}
