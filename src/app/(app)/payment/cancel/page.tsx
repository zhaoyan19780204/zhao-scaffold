import Link from 'next/link';

export default function PaymentCancelPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center">
      <div className="text-5xl">✗</div>
      <h1 className="text-2xl font-bold">支付已取消</h1>
      <p className="text-sm text-muted-foreground">订单未完成支付，可以重新选择套餐。</p>
      <Link href="/payment/checkout" className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground">
        重新支付
      </Link>
    </div>
  );
}
