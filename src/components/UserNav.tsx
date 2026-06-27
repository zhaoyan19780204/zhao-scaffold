'use client';

import { useRouter } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';

export function UserNav() {
  const { user } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await getSupabaseClient().auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500">
        {user?.phone || user?.email || ''}
      </span>
      <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-gray-600">
        退出
      </button>
    </div>
  );
}
