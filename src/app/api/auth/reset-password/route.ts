import { NextRequest, NextResponse } from 'next/server';
import { resetPassword, resetPasswordViaOtp, updatePassword, phoneToEmail } from '@/lib/auth/service';
import { getSupabaseServer } from '@/lib/supabase/server';

// POST: 发送重置邮件（邮箱）
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ success: false, error: '缺少邮箱' }, { status: 400 });
    }
    await resetPassword(email);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[reset-password] Error:', err);
    return NextResponse.json({ success: false, error: '发送失败' }, { status: 400 });
  }
}

// PUT: OTP 验证后重置密码（手机号）
export async function PUT(req: NextRequest) {
  try {
    const { phone, otp, password } = await req.json();

    if (phone && otp && password) {
      // 手机号 OTP 重置
      await resetPasswordViaOtp(phone, otp, password);
      return NextResponse.json({ success: true });
    }

    if (password) {
      // 已登录状态修改密码（从 reset-password 页面来）
      await updatePassword(password);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: '请求参数不完整' }, { status: 400 });
  } catch (err: unknown) {
    console.error('[reset-password-put] Error:', err);
    return NextResponse.json({ success: false, error: '重置失败' }, { status: 400 });
  }
}
