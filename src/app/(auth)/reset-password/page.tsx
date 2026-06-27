'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/config/site';
import type { ApiResponse } from '@/types';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '重置失败');
        return;
      }

      setDone(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">设置新密码</h1>
          <p className="mt-2 text-sm text-muted-foreground">输入你的新密码</p>
        </div>

        {done ? (
          <p className="text-center text-sm text-green-600">密码已重置，正在跳转登录页...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password" placeholder="新密码（至少6位）" value={password}
              onChange={e => setPassword(e.target.value)} minLength={6} required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {loading ? '重置中...' : '重置密码'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
