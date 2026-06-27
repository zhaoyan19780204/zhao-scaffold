import { NextRequest, NextResponse } from 'next/server';
import { verifyNotifySignature, decryptNotifyResource } from '@/lib/payment/wechat';
import { completePayment, activateSubscription } from '@/lib/payment/service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const timestamp = req.headers.get('wechatpay-timestamp') || '';
    const nonce = req.headers.get('wechatpay-nonce') || '';
    const signature = req.headers.get('wechatpay-signature') || '';

    // 1. 强制验签
    const valid = await verifyNotifySignature(timestamp, nonce, body, signature);
    if (!valid) {
      return new NextResponse('FAIL', { status: 401 });
    }

    // 2. 解密 resource
    const payload = JSON.parse(body);
    const resource = decryptNotifyResource(payload.resource);

    const rawTradeNo = resource.out_trade_no as string;
    // 将 32 位无连字符格式还原为 UUID 格式（36 位）
    const outTradeNo = rawTradeNo.length === 32
      ? rawTradeNo.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
      : rawTradeNo;
    const transactionId = resource.transaction_id as string;

    // 3. 原子更新订单状态（防竞态）
    const payment = await completePayment(outTradeNo, transactionId);
    if (!payment) {
      // 订单已处理或不存在
      return new NextResponse('SUCCESS', { status: 200 });
    }

    // 4. 激活订阅
    await activateSubscription(payment.user_id, payment.plan_id);

    return new NextResponse('SUCCESS', { status: 200 });
  } catch (err) {
    console.error('[WeChat Notify] 回调处理失败:', err instanceof Error ? err.message : err);
    return new NextResponse('FAIL', { status: 500 });
  }
}
