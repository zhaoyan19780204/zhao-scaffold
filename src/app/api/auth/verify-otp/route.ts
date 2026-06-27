import { NextRequest, NextResponse } from 'next/server';
import { verifyOtp } from '@/lib/auth/otp';
import { phoneToEmail } from '@/lib/auth/service';

export async function POST(req: NextRequest) {
  try {
    const { email, phone, otp } = await req.json();

    if (!otp) {
      return NextResponse.json(
        { success: false, error: '缺少验证码' },
        { status: 400 },
      );
    }

    const key = email || (phone ? phoneToEmail(phone) : null);
    if (!key) {
      return NextResponse.json(
        { success: false, error: '缺少邮箱或手机号' },
        { status: 400 },
      );
    }

    if (!verifyOtp(key, otp)) {
      return NextResponse.json(
        { success: false, error: '验证码错误或已过期' },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[verify-otp] Error:', err);
    return NextResponse.json(
      { success: false, error: '验证失败，请稍后重试' },
      { status: 500 },
    );
  }
}
