'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { TenantConfig } from '@/lib/tenant';

export default function AdminDashboard() {
  const router = useRouter();
  const [tenants, setTenants] = useState<TenantConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTenants();
  }, []);

  async function loadTenants() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/tenants');
      const data = await res.json();
      if (!data.success) {
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        setError(data.error || '加载失败');
        return;
      }
      setTenants(data.data || []);
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  async function deleteTenant(id: string) {
    if (!confirm('确定删除该租户？')) return;
    try {
      const res = await fetch(`/api/admin/tenants/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setTenants(prev => prev.filter(t => t.id !== id));
      }
    } catch {}
  }

  if (loading) return <p className="text-center text-gray-500 py-10">加载中...</p>;

  if (error) return (
    <div className="text-center py-10">
      <p className="text-red-500 mb-4">{error}</p>
      <p className="text-sm text-gray-500">请先使用管理员账号登录</p>
      <a href="/login" className="text-primary underline text-sm">去登录</a>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">学员列表</h1>
        <a
          href="/admin/tenants/new"
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90"
        >
          ➕ 新增学员
        </a>
      </div>

      <div className="space-y-3">
        {tenants.map(t => (
          <div key={t.id} className="bg-white rounded-lg border p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full inline-block"
                  style={{ backgroundColor: t.isActive ? '#22c55e' : '#ef4444' }}
                />
                <a href={`/admin/tenants/${t.id}`} className="font-medium hover:text-primary">
                  {t.name}
                </a>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {t.fullDomain} {t.ownerName && `· ${t.ownerName}`}
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={`/admin/tenants/${t.id}`}
                className="text-sm text-gray-500 hover:text-gray-700 px-2 py-1"
              >
                编辑
              </a>
              <button
                onClick={() => deleteTenant(t.id)}
                className="text-sm text-red-500 hover:text-red-700 px-2 py-1"
              >
                删除
              </button>
            </div>
          </div>
        ))}

        {tenants.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            还没有学员，点击上方按钮新增
          </div>
        )}
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-800">
        <strong>💡 部署前配置：</strong><br />
        1. 在阿里云 DNS 中添加一条 <code className="bg-blue-100 px-1 rounded">*.tianjia.vip → 服务器 IP</code> 的 A 记录<br />
        2. 设置环境变量 <code className="bg-blue-100 px-1 rounded">ADMIN_EMAIL</code> 为你的管理员邮箱<br />
        3. 学员只需要提供子域名名字，你在本后台添加即可
      </div>
    </div>
  );
}
