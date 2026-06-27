'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import type { ApiResponse } from '@/types';

type LoginMode = 'otp' | 'password';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<LoginMode>('otp');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 发送验证码（OTP 模式）
  async function handleSendOtp() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '发送失败');
        return;
      }
      setStep('otp');
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  // 验证码登录
  async function handleOtpLogin() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '登录失败');
        setStep('input');
        return;
      }
      // 检查用户是否已设密码 — 没设就提示去设置
      const hasPwRes = await fetch('/api/auth/user-has-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const hasPwData: ApiResponse<{ hasPassword: boolean }> = await hasPwRes.json();
      if (hasPwData.success && !hasPwData.data?.hasPassword) {
        router.push('/register?phone=' + encodeURIComponent(phone) + '&setPassword=1');
        router.refresh();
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

  // 密码登录
  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '密码错误，试试用验证码登录');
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

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{siteConfig.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">登录你的账号</p>
        </div>

        {/* 模式切换 */}
        <div className="flex border rounded-md overflow-hidden">
          <button
            type="button"
            className={`flex-1 py-2 text-sm ${mode === 'otp' ? 'bg-primary text-primary-foreground' : ''}`}
            onClick={() => { setMode('otp'); setStep('input'); setError(''); }}
          >
            验证码登录
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm ${mode === 'password' ? 'bg-primary text-primary-foreground' : ''}`}
            onClick={() => { setMode('password'); setError(''); }}
          >
            密码登录
          </button>
        </div>

        {/* ---- 验证码登录 ---- */}
        {mode === 'otp' && (
          <div className="space-y-4">
            {/* Step 1: 输入手机号 */}
            {step === 'input' && (
              <>
                <input
                  type="tel" placeholder="手机号" value={phone}
                  onChange={e => setPhone(e.target.value)} required
                  className="w-full rounded-md border px-3 py-2 text-sm"
                />
                {error && <p className="text-sm text-red-500">{error}</p>}
                <button onClick={handleSendOtp} disabled={loading || !phone}
                  className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
                  {loading ? '发送中...' : '发送验证码'}
                </button>
              </>
            )}

            {/* Step 2: 输入验证码 */}
            {step === 'otp' && (
              <>
                <p className="text-sm text-muted-foreground">
                  验证码已发送至 <strong>{phone}</strong>
                </p>
                <input
                  type="text" placeholder="验证码" value={otp}
                  onChange={e => setOtp(e.target.value)} maxLength={6} required
                  className="w-full rounded-md border px-3 py-2 text-sm text-center text-lg tracking-widest"
                />
                {error && <p className="text-sm text-red-500">{error}</p>}
                <button onClick={handleOtpLogin} disabled={loading || otp.length < 4}
                  className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
                  {loading ? '登录中...' : '登录'}
                </button>
                <button onClick={() => { setStep('input'); setError(''); }}
                  className="w-full text-sm text-muted-foreground underline">
                  换一个手机号
                </button>
              </>
            )}
          </div>
        )}

        {/* ---- 密码登录 ---- */}
        {mode === 'password' && (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <input
              type="tel" placeholder="手机号" value={phone}
              onChange={e => setPhone(e.target.value)} required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            <input
              type="password" placeholder="密码" value={password}
              onChange={e => setPassword(e.target.value)} required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {loading ? '登录中...' : '登录'}
            </button>
          </form>
        )}

        <div className="text-center text-sm space-y-1">
          <p>
            还没有账号？
            <Link href="/register" className="text-primary underline">注册</Link>
          </p>
          <p>
            <Link href="/forgot-password" className="text-muted-foreground underline">忘记密码？</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
