'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/config/site';
import type { ApiResponse } from '@/types';

const plans = siteConfig.payment.plans;
const providers = siteConfig.payment.providers;

export default function CheckoutPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<string>(plans[0]?.id || '');
  const [selectedProvider, setSelectedProvider] = useState<string>(
    providers.wechat.enabled ? 'wechat' : providers.alipay.enabled ? 'alipay' : 'stripe'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handlePay() {
    setError('');
    setLoading(true);

    try {
      // 1. 创建订单
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlan, provider: selectedProvider }),
      });

      const orderData: ApiResponse<{ orderId: string }> = await orderRes.json();
      if (!orderData.success) {
        setError(orderData.error || '创建订单失败');
        setLoading(false);
        return;
      }

      // 2. 跳转支付（不同 provider 处理方式不同）
      if (selectedProvider === 'wechat') {
        // 微信扫码支付 — 获取二维码
        const payRes = await fetch('/api/payment/wechat/native-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: orderData.data!.orderId }),
        });

        const payData: ApiResponse<{ codeUrl: string }> = await payRes.json();
        if (!payData.success) {
          setError(payData.error || '支付失败');
          setLoading(false);
          return;
        }

        // 显示二维码（简化处理 — 实际应弹窗展示）
        window.location.href = payData.data!.codeUrl;
      } else if (selectedProvider === 'alipay') {
        const payRes = await fetch('/api/payment/alipay/page-pay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: orderData.data!.orderId }),
        });

        const payData: ApiResponse<{ url: string }> = await payRes.json();
        if (!payData.success) {
          setError(payData.error || '支付失败');
          setLoading(false);
          return;
        }

        window.location.href = payData.data!.url;
      } else {
        // Stripe
        const payRes = await fetch('/api/payment/stripe/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: orderData.data!.orderId }),
        });

        const payData: ApiResponse<{ url: string }> = await payRes.json();
        if (!payData.success) {
          setError(payData.error || '支付失败');
          setLoading(false);
          return;
        }

        window.location.href = payData.data!.url;
      }
    } catch {
      setError('网络错误');
      setLoading(false);
    }
  }

  const selected = plans.find(p => p.id === selectedPlan);

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">选择套餐</h1>
      </div>

      {/* 套餐选择 */}
      <div className="space-y-3">
        {plans.map(plan => (
          <div
            key={plan.id}
            className={`rounded-lg border p-4 cursor-pointer transition-colors ${selectedPlan === plan.id ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-gray-400'}`}
            onClick={() => setSelectedPlan(plan.id)}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">{plan.name}</span>
                {plan.popular && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">推荐</span>
                )}
              </div>
              <span className="text-lg font-bold">¥{plan.price}</span>
            </div>
            <div className="mt-2 flex gap-2">
              {plan.features.map(f => (
                <span key={f} className="text-xs text-muted-foreground">{f}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 支付方式 */}
      <div className="flex gap-2">
        {providers.wechat.enabled && (
          <button
            className={`flex-1 rounded-md border py-2 text-sm ${selectedProvider === 'wechat' ? 'border-primary bg-primary/5' : ''}`}
            onClick={() => setSelectedProvider('wechat')}
          >
            微信支付
          </button>
        )}
        {providers.alipay.enabled && (
          <button
            className={`flex-1 rounded-md border py-2 text-sm ${selectedProvider === 'alipay' ? 'border-primary bg-primary/5' : ''}`}
            onClick={() => setSelectedProvider('alipay')}
          >
            支付宝
          </button>
        )}
        {providers.stripe.enabled && (
          <button
            className={`flex-1 rounded-md border py-2 text-sm ${selectedProvider === 'stripe' ? 'border-primary bg-primary/5' : ''}`}
            onClick={() => setSelectedProvider('stripe')}
          >
            Stripe
          </button>
        )}
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        onClick={handlePay}
        disabled={loading || !selectedPlan}
        className="w-full rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {loading ? '处理中...' : `支付 ¥${selected?.price || 0}`}
      </button>
    </div>
  );
}
