import { NextRequest, NextResponse } from 'next/server';
import { verifyAlipayNotifySignature } from '@/lib/payment/alipay';
import { completePayment, activateSubscription } from '@/lib/payment/service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();

    // 解析 form-encoded 回调参数
    const params: Record<string, string> = {};
    for (const [key, value] of new URLSearchParams(body)) {
      params[key] = value;
    }

    // 1. 强制验签
    if (!verifyAlipayNotifySignature(params)) {
      return new NextResponse('fail', { status: 401 });
    }

    // 2. 检查交易状态
    if (params.trade_status !== 'TRADE_SUCCESS' && params.trade_status !== 'TRADE_FINISHED') {
      return new NextResponse('success', { status: 200 });
    }

    const rawTradeNo = params.out_trade_no || '';
    // 将 32 位无连字符格式还原为 UUID 格式（36 位）
    const outTradeNo = rawTradeNo.length === 32
      ? rawTradeNo.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
      : rawTradeNo;
    const transactionId = params.trade_no || '';

    // 3. 原子更新订单状态（防竞态）
    const payment = await completePayment(outTradeNo, transactionId);
    if (!payment) {
      return new NextResponse('success', { status: 200 });
    }

    // 4. 激活订阅
    await activateSubscription(payment.user_id, payment.plan_id);

    return new NextResponse('success', { status: 200 });
  } catch (err) {
    console.error('[Alipay Notify] 回调处理失败:', err instanceof Error ? err.message : err);
    return new NextResponse('fail', { status: 500 });
  }
}
