'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import type { ApiResponse } from '@/types';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'input' | 'otp' | 'reset'>('input');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

  // 验证 OTP + 设置新密码
  async function handleResetPassword() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp, password: newPassword }),
      });
      const data: ApiResponse = await res.json();
      if (!data.success) {
        setError(data.error || '重置失败');
        setStep('otp');
        return;
      }
      // 重置成功，跳转到登录
      router.push('/login?reset=1');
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
          <h1 className="text-2xl font-bold">重置密码</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {step === 'input' && '输入手机号，接收验证码'}
            {step === 'otp' && '输入验证码'}
            {step === 'reset' && '设置新密码'}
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

        {/* Step 2: 输入验证码 + 新密码 */}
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
            <input
              type="password" placeholder="新密码（至少6位）" value={newPassword}
              onChange={e => setNewPassword(e.target.value)} minLength={6} required
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button onClick={handleResetPassword} disabled={loading || otp.length < 4 || newPassword.length < 6}
              className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {loading ? '重置中...' : '重置密码并登录'}
            </button>
          </div>
        )}

        <p className="text-center text-sm">
          <Link href="/login" className="text-muted-foreground underline">返回登录</Link>
        </p>
      </div>
    </div>
  );
}
