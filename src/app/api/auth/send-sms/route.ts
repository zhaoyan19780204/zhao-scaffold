import { NextRequest, NextResponse } from 'next/server';
import { sendSms } from '@/lib/auth/sms';
import { phoneToEmail } from '@/lib/auth/service';
import { storeOtp } from '@/lib/auth/otp';

export async function POST(req: NextRequest) {
  try {
    const { email, phone } = await req.json();

    if (phone) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const targetEmail = phoneToEmail(phone);

      await sendSms({
        phone: phone.replace(/\D/g, ''),
        code,
      });

      // Store OTP server-side, never return to client
      storeOtp(targetEmail, code);

      return NextResponse.json({ success: true });
    }

    if (email) {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        },
        body: JSON.stringify({ email, create_user: false }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { success: false, error: '验证码发送失败' },
          { status: 500 },
        );
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: '缺少手机号' },
      { status: 400 },
    );
  } catch (err: unknown) {
    console.error('[send-sms] Error:', err);
    return NextResponse.json(
      { success: false, error: '发送失败，请稍后重试' },
      { status: 500 },
    );
  }
}
