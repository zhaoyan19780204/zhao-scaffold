import { NextRequest, NextResponse } from 'next/server';
import { signInWithPhone, loginWithPhoneOtp, phoneToEmail } from '@/lib/auth/service';
import { verifyOtp } from '@/lib/auth/otp';

// POST: 密码登录
export async function POST(req: NextRequest) {
  try {
    const { email, phone, password } = await req.json();

    if (!password) {
      return NextResponse.json({ success: false, error: '缺少密码' }, { status: 400 });
    }

    if (email) {
      await signInWithPhone(email, password);
    } else if (phone) {
      await signInWithPhone(phone, password);
    } else {
      return NextResponse.json({ success: false, error: '缺少邮箱或手机号' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[login] Error:', err);
    return NextResponse.json({ success: false, error: '登录失败，请检查手机号和密码' }, { status: 400 });
  }
}

// PUT: 验证码登录（OTP）
export async function PUT(req: NextRequest) {
  try {
    const { phone, otp } = await req.json();

    if (!phone || !otp) {
      return NextResponse.json({ success: false, error: '缺少手机号或验证码' }, { status: 400 });
    }

    const email = phoneToEmail(phone);

    // 验证 OTP
    if (!verifyOtp(email, otp)) {
      return NextResponse.json({ success: false, error: '验证码错误或已过期' }, { status: 400 });
    }

    await loginWithPhoneOtp(phone, otp);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[login-otp] Error:', err);
    return NextResponse.json({ success: false, error: '登录失败，请稍后重试' }, { status: 400 });
  }
}
