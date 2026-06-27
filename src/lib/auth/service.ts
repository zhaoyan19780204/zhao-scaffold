import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { getSupabaseServer } from '@/lib/supabase/server';
import type { UserProfile } from '@/types';
import { verifyOtp } from '@/lib/auth/otp';

// ---- 辅助：通过 email 查找用户 ----
// 注：Supabase Admin API 不支持按 email 筛选，需要全量查询

async function findUserByEmail(email: string) {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw error;
  return data?.users?.find(u => u.email === email) || null;
}

// ---- 邮箱登录 ----

export async function signInWithEmail(email: string, password: string) {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

// ---- 手机号登录 ----

export function phoneToEmail(phone: string, domain?: string): string {
  const d = domain || process.env.SITE_EMAIL_DOMAIN || 'user.local';
  return `phone${phone.replace(/\D/g, '')}@${d}`;
}

export async function signInWithPhone(phone: string, password: string) {
  const email = phoneToEmail(phone);
  return signInWithEmail(email, password);
}

// ---- 邮箱注册 ----

export async function signUpWithEmail(email: string, password: string) {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

// ---- 手机号注册 + 设置密码 ----

export async function signUpWithPhone(phone: string, password: string) {
  const email = phoneToEmail(phone);
  const admin = getSupabaseAdmin();
  const cleanedPhone = phone.replace(/\D/g, '');

  // 查找是否已有用户（可能由 OTP 登录自动创建）
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    // 已有用户 → 更新密码和 metadata
    await admin.auth.admin.updateUserById(existingUser.id, {
      password,
      user_metadata: { ...existingUser.user_metadata, phone: cleanedPhone, hasPassword: true },
    });
    // 用新密码登录
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  // 新用户
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    phone: cleanedPhone,
    user_metadata: { phone: cleanedPhone, hasPassword: true },
  });
  if (error) throw error;

  // 创建后自动登录
  const supabase = await getSupabaseServer();
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({ email, password });
  if (loginError) throw loginError;
  return loginData;
}

// ---- 手机号 OTP 登录（无需密码） ----

export async function loginWithPhoneOtp(phone: string, otp: string) {
  const email = phoneToEmail(phone);
  const cleanedPhone = phone.replace(/\D/g, '');

  // 1. 验证 OTP
  if (!verifyOtp(email, otp)) {
    throw new Error('验证码错误或已过期');
  }

  // 2. 查找或创建 Supabase 用户 + 临时密码登录
  const admin = getSupabaseAdmin();
  const sessionPassword = crypto.randomUUID();

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    await admin.auth.admin.updateUserById(existingUser.id, {
      password: sessionPassword,
    });
  } else {
    await admin.auth.admin.createUser({
      email,
      password: sessionPassword,
      email_confirm: true,
      phone: cleanedPhone,
      user_metadata: { phone: cleanedPhone, hasPassword: false },
    });
  }

  // 3. 用临时密码登录（创建 Session Cookie）
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: sessionPassword,
  });
  if (error) throw error;
  return data;
}

// ---- 检查用户是否设置了密码 ----

export async function userHasPassword(phone: string): Promise<boolean> {
  const email = phoneToEmail(phone);
  try {
    const user = await findUserByEmail(email);
    return user?.user_metadata?.hasPassword === true;
  } catch {
    return false;
  }
}

// ---- OTP 验证（Supabase 内置） ----

export async function verifySupabaseOtp(email: string, token: string, type: 'email' | 'sms' = 'email') {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type,
  });
  if (error) throw error;
  return data;
}

// ---- 通过 OTP 重置密码 ----

export async function resetPasswordViaOtp(phone: string, otp: string, newPassword: string) {
  const email = phoneToEmail(phone);

  // 验证 OTP
  if (!verifyOtp(email, otp)) {
    throw new Error('验证码错误或已过期');
  }

  // 查找用户并更新密码
  const admin = getSupabaseAdmin();
  const existingUser = await findUserByEmail(email);

  if (!existingUser) {
    throw new Error('用户不存在');
  }

  await admin.auth.admin.updateUserById(existingUser.id, {
    password: newPassword,
    user_metadata: { ...existingUser.user_metadata, hasPassword: true },
  });

  // 用新密码重新登录
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: newPassword });
  if (error) throw error;
  return data;
}

// ---- 重置密码（邮箱） ----

export async function resetPassword(email: string) {
  const url = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${url}/reset-password`,
  });
  if (error) throw error;
}

export async function updatePassword(newPassword: string) {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
  return data;
}

// ---- 获取当前用户 ----

export async function getCurrentUser(): Promise<UserProfile | null> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  return {
    id: data.user.id,
    email: data.user.email ?? null,
    phone: data.user.phone ?? null,
    createdAt: data.user.created_at,
  };
}

// ---- 登出 ----

export async function signOut() {
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
