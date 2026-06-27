'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import type { ApiResponse } from '@/types';

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [step, setStep] = useState<'input' | 'otp' | 'password'>('input');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 从登录页跳来设置密码，直接跳到密码步骤
  useEffect(() => {
    if (searchParams.get('setPassword') === '1' && searchParams.get('phone')) {
      setStep('password');
    }
  }, [searchParams]);

  // 发送验证码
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

  // 验证 OTP
  async function handleVerifyOtp() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '验证失败');
        return;
      }
      setStep('password');
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  // 设置密码完成注册
  async function handleSetPassword() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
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

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{siteConfig.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {step === 'input' && '输入手机号，接收验证码'}
            {step === 'otp' && '输入验证码'}
            {step === 'password' && '设置登录密码'}
          </p>
        </div>

        {/* Step 1: 输入手机号 */}
        {step === 'input' && (
          <div className="space-y-4">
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
          </div>
        )}

        {/* Step 2: 输入 OTP */}
        {step === 'otp' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              验证码已发送至 <strong>{phone}</strong>
            </p>
            <input
              type="text" placeholder="验证码" value={otp}
              onChange={e => setOtp(e.target.value)} maxLength={6} required
              className="w-full rounded-md border px-3 py-2 text-sm text-center text-lg tracking-widest"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button onClick={handleVerifyOtp} disabled={loading || otp.length < 4}
              className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {loading ? '验证中...' : '验证'}
            </button>
            <button onClick={() => setStep('input')}
              className="w-full text-sm text-muted-foreground underline">
              换一个手机号
            </button>
          </div>
        )}

        {/* Step 3: 设置密码 */}
        {step === 'password' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              手机号 <strong>{phone}</strong>
            </p>
            <input
              type="password" placeholder="设置密码（至少6位）" value={password}
              onChange={e => setPassword(e.target.value)} minLength={6} required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button onClick={handleSetPassword} disabled={loading || password.length < 6}
              className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {loading ? '提交中...' : '完成注册'}
            </button>
          </div>
        )}

        <p className="text-center text-sm">
          已有账号？<Link href="/login" className="text-primary underline">登录</Link>
        </p>
      </div>
    </div>
  );
}
