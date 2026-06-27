/**
 * Stripe 支付 — Webhook 验签 + Checkout Session
 *
 * 文档：https://docs.stripe.com/api
 *
 * 注意：需要在项目根目录安装 stripe 依赖：
 *   npm install stripe
 *
 * 如果未安装，以下代码在首次实际调用 stripe 时报错，不影响其他支付方式。
 */

// ---- 验签 ----

export async function verifyStripeWebhook(
  body: string,
  signature: string,
): Promise<Record<string, unknown>> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET 未配置');

  // 使用 Stripe SDK 验签（需要 npm install stripe）
  const stripe = await importStripe();
  try {
    return stripe.webhooks.constructEvent(
      body,
      signature,
      secret,
    ) as unknown as Record<string, unknown>;
  } catch (err) {
    throw new Error(`Stripe webhook 验签失败: ${(err as Error).message}`);
  }
}

// ---- 创建 Checkout Session ----

export async function createStripeCheckout(params: {
  amount: number;          // 分
  currency?: string;
  planName: string;
  orderId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ url: string; sessionId: string }> {
  const stripe = await importStripe();
  const session = await stripe.checkout.sessions.create({
    line_items: [{
      price_data: {
        currency: params.currency || 'cny',
        product_data: { name: params.planName },
        unit_amount: params.amount,
      },
      quantity: 1,
    }],
    mode: 'payment',
    metadata: { orderId: params.orderId },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  });

  if (!session.url || !session.id) {
    throw new Error('Stripe 创建会话失败');
  }

  return { url: session.url, sessionId: session.id };
}

// ---- 动态导入 Stripe SDK ----

let _stripe: Awaited<ReturnType<typeof createStripe>> | null = null;

async function createStripe() {
  const { default: Stripe } = await import('stripe');
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY 未配置');
  return new Stripe(key, { apiVersion: '2025-01-27.acacia' as any });
}

async function importStripe() {
  if (!_stripe) _stripe = await createStripe();
  return _stripe;
}
