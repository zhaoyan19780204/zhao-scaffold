'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import type { ApiResponse } from '@/types';

type AuthMode = 'login' | 'register';

interface Props {
  mode: AuthMode;
}

export default function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [contactMode, setContactMode] = useState<'email' | 'phone'>(
    siteConfig.auth.email ? 'email' : 'phone'
  );
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ---- 发送验证码 ----
  async function sendOtp() {
    setError('');
    setLoading(true);

    const target = contactMode === 'email' ? email : phone;

    try {
      const res = await fetch('/api/auth/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactMode === 'email' ? { email } : { phone }),
      });

      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '发送失败');
        return;
      }

      setOtpSent(true);
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  // ---- 登录 ----
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const body: Record<string, string> = { password };
      if (contactMode === 'email') body.email = email;
      else body.phone = phone;

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '登录失败');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  // ---- 注册 ----
  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const body: Record<string, string> = { password };
      if (contactMode === 'email') body.email = email;
      else body.phone = phone;

      if (otpSent) body.otp = otp;

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '注册失败');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === 'register';

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{siteConfig.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRegister ? '创建你的账号' : '登录你的账号'}
          </p>
        </div>

        {/* 邮箱 / 手机号 切换 */}
        {siteConfig.auth.email && siteConfig.auth.phone && (
          <div className="flex border rounded-md overflow-hidden">
            <button
              type="button"
              className={`flex-1 py-2 text-sm ${contactMode === 'email' ? 'bg-primary text-primary-foreground' : ''}`}
              onClick={() => setContactMode('email')}
            >
              邮箱
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm ${contactMode === 'phone' ? 'bg-primary text-primary-foreground' : ''}`}
              onClick={() => setContactMode('phone')}
            >
              手机号
            </button>
          </div>
        )}

        <form onSubmit={isRegister ? handleRegister : handleLogin} className="space-y-4">
          {contactMode === 'email' ? (
            <input
              type="email"
              placeholder="邮箱"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          ) : (
            <input
              type="tel"
              placeholder="手机号"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          )}

          {/* 注册时：发送验证码 */}
          {isRegister && (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="验证码"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                required
                className="flex-1 rounded-md border px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={sendOtp}
                disabled={loading || (!email && !phone)}
                className="rounded-md border px-3 py-2 text-xs disabled:opacity-50 whitespace-nowrap"
              >
                {otpSent ? '已发送' : '获取验证码'}
              </button>
            </div>
          )}

          <input
            type="password"
            placeholder="密码"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {loading ? '处理中...' : isRegister ? '注册' : '登录'}
          </button>
        </form>

        <div className="text-center text-sm space-y-1">
          {isRegister ? (
            <p>
              已有账号？<Link href="/login" className="text-primary underline">登录</Link>
            </p>
          ) : (
            <>
              <p>
                还没有账号？<Link href="/register" className="text-primary underline">注册</Link>
              </p>
              {siteConfig.auth.email && (
                <p>
                  <Link href="/forgot-password" className="text-muted-foreground underline">忘记密码？</Link>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
