import { NextRequest, NextResponse } from 'next/server';
import { signUpWithPhone } from '@/lib/auth/service';

export async function POST(req: NextRequest) {
  try {
    const { phone, password } = await req.json();

    if (!phone) {
      return NextResponse.json({ success: false, error: '缺少手机号' }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, error: '密码至少6位' }, { status: 400 });
    }

    // 手机号注册/设置密码 — 创建用户或更新密码后自动登录
    await signUpWithPhone(phone, password);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[register] Error:', err);
    return NextResponse.json({ success: false, error: '注册失败，请稍后重试' }, { status: 400 });
  }
}
