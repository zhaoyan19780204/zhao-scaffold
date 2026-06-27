'use client';

import { useAuth } from '@/hooks/use-auth';
import { UserNav } from '@/components/UserNav';

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center min-h-screen">加载中...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="font-bold">个人中心</h1>
          <UserNav />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
        <div className="bg-white rounded-lg border p-6 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
            👤
          </div>
          <p className="font-medium">{user?.phone || user?.email || '用户'}</p>
          <p className="text-xs text-gray-400 mt-1">已登录</p>
        </div>

        <a href="/settings" className="block bg-white rounded-lg border p-4 text-sm hover:bg-gray-50">
          ⚙️ 设置
        </a>
      </main>
    </div>
  );
}
