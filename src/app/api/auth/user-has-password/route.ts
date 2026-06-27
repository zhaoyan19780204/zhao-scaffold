import { NextRequest, NextResponse } from 'next/server';
import { phoneToEmail } from '@/lib/auth/service';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

async function findUserByEmail(email: string) {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw error;
  return data?.users?.find(u => u.email === email) || null;
}

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();
    if (!phone) {
      return NextResponse.json({ success: false, error: '缺少手机号' }, { status: 400 });
    }

    const email = phoneToEmail(phone);
    const user = await findUserByEmail(email);
    const hasPassword = user?.user_metadata?.hasPassword === true;

    return NextResponse.json({ success: true, data: { hasPassword } });
  } catch (err: unknown) {
    console.error('[user-has-password] Error:', err);
    return NextResponse.json({ success: false, error: '查询失败' }, { status: 500 });
  }
}
