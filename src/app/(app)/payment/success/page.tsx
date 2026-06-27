import Link from 'next/link';

export default function PaymentSuccessPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center">
      <div className="text-5xl">✓</div>
      <h1 className="text-2xl font-bold">支付成功</h1>
      <p className="text-sm text-muted-foreground">感谢你的订阅！会员权益已生效。</p>
      <Link href="/dashboard" className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground">
        进入工作台
      </Link>
    </div>
  );
}
