'use client';

import { useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase/client';
import { UserNav } from '@/components/UserNav';

export default function SettingsPage() {
  const router = useRouter();

  async function handleLogout() {
    await getSupabaseClient().auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="font-bold">设置</h1>
          <UserNav />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
        <div className="bg-white rounded-lg border divide-y">
          <div className="p-4 flex items-center justify-between">
            <span className="text-sm">通知</span>
            <span className="text-xs text-gray-400">即将推出</span>
          </div>
          <div className="p-4 flex items-center justify-between">
            <span className="text-sm">关于</span>
            <span className="text-xs text-gray-400">v1.0.0</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-3 text-sm text-red-500 bg-white rounded-lg border hover:bg-red-50"
        >
          退出登录
        </button>
      </main>
    </div>
  );
}
