'use client';

import { useState } from 'react';
import type { ApiResponse } from '@/types';

interface Props {
  planId: string;
  provider: 'wechat' | 'alipay' | 'stripe';
  label: string;
  className?: string;
}

export default function PayButton({ planId, provider, label, className }: Props) {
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
        body: JSON.stringify({ planId, provider }),
      });

      const orderData: ApiResponse<{ orderId: string }> = await orderRes.json();
      if (!orderData.success) {
        setError(orderData.error || '创建订单失败');
        setLoading(false);
        return;
      }

      const orderId = orderData.data!.orderId;

      // 2. 根据 provider 跳转支付
      if (provider === 'alipay') {
        const payRes = await fetch('/api/payment/alipay/page-pay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        const payData: ApiResponse<{ url: string }> = await payRes.json();
        if (!payData.success) {
          setError(payData.error || '支付失败');
          setLoading(false);
          return;
        }
        window.location.href = payData.data!.url;
      } else if (provider === 'stripe') {
        const payRes = await fetch('/api/payment/stripe/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        const payData: ApiResponse<{ url: string }> = await payRes.json();
        if (!payData.success) {
          setError(payData.error || '支付失败');
          setLoading(false);
          return;
        }
        window.location.href = payData.data!.url;
      } else {
        // wechat — 跳转到扫码/JSAPI 支付页
        const payRes = await fetch('/api/payment/wechat/jsapi-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        const payData = await payRes.json();
        if (!payData.success) {
          setError(payData.error || '支付失败');
          setLoading(false);
          return;
        }
        // JSAPI 参数返回给调用方（H5 中需要 WeixinJSBridge）
        const params = payData.data;
        if (typeof window !== 'undefined' && (window as any).WeixinJSBridge) {
          (window as any).WeixinJSBridge.invoke('getBrandWCPayRequest', params, (res: any) => {
            if (res.err_msg === 'get_brand_wcpay_request:ok') {
              window.location.href = `/payment/success?orderId=${orderId}`;
            } else {
              setError('支付取消或失败');
            }
          });
        } else {
          setError('请在微信中打开此页面');
        }
      }
    } catch {
      setError('网络错误');
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handlePay}
        disabled={loading}
        className={`w-full rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-50 ${className || ''}`}
      >
        {loading ? '处理中...' : label}
      </button>
      {error && <p className="text-sm text-red-500 text-center">{error}</p>}
    </div>
  );
}
