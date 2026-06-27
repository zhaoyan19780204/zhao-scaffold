'use client';

import { useAuth } from '@/hooks/use-auth';
import { UserNav } from '@/components/UserNav';

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">加载中...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="font-bold">仪表盘</h1>
          <UserNav />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <div className="bg-white rounded-lg border p-8 text-center">
          <div className="text-4xl mb-4">🚀</div>
          <h2 className="text-lg font-bold mb-2">欢迎回来</h2>
          <p className="text-sm text-gray-500 mb-4">
            {user?.phone ? `手机号: ${user.phone}` : user?.email ? `邮箱: ${user.email}` : ''}
          </p>
          <p className="text-sm text-gray-400">
            从这里开始构建你的业务功能吧！
          </p>
        </div>
      </main>
    </div>
  );
}
