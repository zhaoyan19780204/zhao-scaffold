-- ============================================================
-- 多租户配置表
-- 每个学员（子域名）对应一条记录
-- ============================================================

CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subdomain VARCHAR(255) UNIQUE NOT NULL,        -- 子域名，如 'abc'
  full_domain VARCHAR(255) UNIQUE NOT NULL,      -- 完整域名，如 'abc.tianjia.vip'
  name VARCHAR(255) NOT NULL DEFAULT '我的网站',  -- 网站名称
  tagline VARCHAR(255) DEFAULT '',               -- 标语
  description TEXT DEFAULT '',                   -- 描述
  primary_color VARCHAR(7) DEFAULT '#F59E0B',    -- 品牌色
  logo_url TEXT DEFAULT '/logo.svg',             -- Logo
  favicon TEXT DEFAULT '/favicon.ico',           -- 图标
  is_active BOOLEAN DEFAULT true,                -- 是否启用
  owner_name VARCHAR(255) DEFAULT '',            -- 学员姓名
  owner_phone VARCHAR(20) DEFAULT '',            -- 学员手机号
  expires_at TIMESTAMPTZ,                        -- 到期时间
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 用 full_domain 查询（最常见操作）
CREATE INDEX IF NOT EXISTS idx_tenants_domain ON public.tenants(full_domain);

-- 启用 RLS（仅管理员可操作）
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

-- 允许所有已登录用户读取（租户前端需要）
CREATE POLICY "tenants_select_all" ON public.tenants
  FOR SELECT USING (true);

-- 仅服务端 API 可写入（通过 service_role）
CREATE POLICY "tenants_insert_admin" ON public.tenants
  FOR INSERT WITH CHECK (false);

CREATE POLICY "tenants_update_admin" ON public.tenants
  FOR UPDATE USING (false);

CREATE POLICY "tenants_delete_admin" ON public.tenants
  FOR DELETE USING (false);
