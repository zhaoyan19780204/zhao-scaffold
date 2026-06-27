'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { TenantConfig } from '@/lib/tenant';

export default function EditTenantPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [form, setForm] = useState({
    subdomain: '',
    name: '',
    tagline: '',
    description: '',
    primaryColor: '#F59E0B',
    ownerName: '',
    ownerPhone: '',
  });
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'tianjia.vip';

  useEffect(() => {
    loadTenant();
  }, [id]);

  async function loadTenant() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/tenants');
      const data = await res.json();
      if (!data.success) {
        router.push('/admin');
        return;
      }
      const t: TenantConfig | undefined = data.data?.find((t: any) => t.id === id);
      if (!t) {
        router.push('/admin');
        return;
      }
      setForm({
        subdomain: t.subdomain,
        name: t.name,
        tagline: t.tagline,
        description: t.description,
        primaryColor: t.primaryColor,
        ownerName: t.ownerName,
        ownerPhone: t.ownerPhone,
      });
      setIsActive(t.isActive);
    } catch {}
    finally { setLoading(false); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/tenants/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          fullDomain: `${form.subdomain}.${mainDomain}`,
          isActive,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || '保存失败');
        return;
      }
      router.push('/admin');
    } catch {
      setError('网络错误');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-center text-gray-500 py-10">加载中...</p>;

  const previewDomain = form.subdomain || 'abc';

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">编辑学员</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
          <label className="text-sm font-medium">启用状态</label>
          <button
            type="button"
            onClick={() => setIsActive(!isActive)}
            className={`relative w-11 h-6 rounded-full transition-colors ${isActive ? 'bg-green-500' : 'bg-gray-300'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isActive ? 'translate-x-5' : ''}`} />
          </button>
          <span className="text-sm text-gray-500">{isActive ? '已启用' : '已停用'}</span>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">子域名</label>
          <div className="flex items-center gap-2">
            <input type="text" value={form.subdomain}
              onChange={e => setForm({ ...form, subdomain: e.target.value })}
              required className="flex-1 rounded-md border px-3 py-2 text-sm" />
            <span className="text-sm text-gray-400">.{mainDomain}</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {previewDomain}.{mainDomain}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">网站名称</label>
          <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-md border px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">标语</label>
          <input type="text" value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-md border px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">描述</label>
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-md border px-3 py-2 text-sm" rows={2} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">品牌色</label>
          <div className="flex items-center gap-2">
            <input type="color" value={form.primaryColor}
              onChange={e => setForm({ ...form, primaryColor: e.target.value })}
              className="w-10 h-10 rounded border cursor-pointer" />
            <span className="text-sm text-gray-500">{form.primaryColor}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">学员姓名</label>
          <input type="text" value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })}
            className="w-full rounded-md border px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">学员手机号</label>
          <input type="tel" value={form.ownerPhone} onChange={e => setForm({ ...form, ownerPhone: e.target.value })}
            className="w-full rounded-md border px-3 py-2 text-sm" />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={saving || !form.subdomain}
            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-md text-sm font-medium disabled:opacity-50">
            {saving ? '保存中...' : '保存'}
          </button>
          <a href="/admin" className="px-6 py-2.5 rounded-md text-sm border hover:bg-gray-50">
            取消
          </a>
        </div>
      </form>
    </div>
  );
}
