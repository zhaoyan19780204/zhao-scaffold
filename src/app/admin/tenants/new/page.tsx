'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewTenantPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    subdomain: '',
    name: '我的网站',
    tagline: '',
    description: '',
    primaryColor: '#F59E0B',
    ownerName: '',
    ownerPhone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'tianjia.vip';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          fullDomain: `${form.subdomain}.${mainDomain}`,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || '创建失败');
        return;
      }
      router.push('/admin');
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  const previewDomain = form.subdomain || 'abc';

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">新增学员</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">子域名</label>
          <div className="flex items-center gap-2">
            <input
              type="text" placeholder="abc" value={form.subdomain}
              onChange={e => setForm({ ...form, subdomain: e.target.value })}
              required className="flex-1 rounded-md border px-3 py-2 text-sm"
            />
            <span className="text-sm text-gray-400">.{mainDomain}</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            学员将使用 <strong>{previewDomain}.{mainDomain}</strong> 访问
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
          <button type="submit" disabled={loading || !form.subdomain}
            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-md text-sm font-medium disabled:opacity-50">
            {loading ? '创建中...' : '创建学员'}
          </button>
          <a href="/admin" className="px-6 py-2.5 rounded-md text-sm border hover:bg-gray-50">
            取消
          </a>
        </div>
      </form>
    </div>
  );
}
