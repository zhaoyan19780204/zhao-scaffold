import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/service';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';

/**
 * 管理后台权限守卫
 * 检查当前登录用户是否是指定的管理员邮箱
 */
export async function requireAdmin() {
  if (!ADMIN_EMAIL) {
    return NextResponse.json(
      { success: false, error: '未配置管理员邮箱' },
      { status: 500 },
    );
  }

  const user = await getCurrentUser();
  if (!user || !user.email) {
    return NextResponse.json(
      { success: false, error: '未登录' },
      { status: 401 },
    );
  }

  if (user.email !== ADMIN_EMAIL) {
    return NextResponse.json(
      { success: false, error: '无权限' },
      { status: 403 },
    );
  }

  return null; // 通过
}
