import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
        <p className="text-muted-foreground">页面不存在</p>
        <Link href="/" className="text-sm text-primary underline">
          返回首页
        </Link>
      </div>
    </div>
  );
}
