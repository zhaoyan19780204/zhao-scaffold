# 🏫 赵老师的脚手架

> 登录 / 支付 / 部署 开箱即用，你只需要写自己的页面。

---

## 这是什么？

赵老师帮你配好了全套后端，你拿到后：

```
git clone + npm install + npm run dev
```

然后专心写你的业务页面就行。**不用管登录、不用管支付、不用管数据库、不用管部署。**

## 开箱自带

| 功能 | 说明 |
|------|------|
| ✅ 手机号登录注册 | 验证码登录 + 密码登录，忘记密码可重置 |
| ✅ 微信 / 支付宝 / Stripe 支付 | 接口已集成，改配置就能开 |
| ✅ shadcn/ui 组件库 | 按钮、弹窗、表单直接用 |
| ✅ Magic UI 兼容 | 已装 framer-motion，去 magicui.design 复制粘贴 |
| ✅ Supabase 数据库 | 用户认证 + PostgreSQL 已连接 |
| ✅ 多租户 | 每位学员一个独立子域名站点 |
| ✅ Docker 部署 | 老师帮你部署到阿里云 |

## 30 秒上手

```bash
# 1. 下载
git clone <仓库地址> my-site
cd my-site

# 2. 安装依赖（如果慢就用 npm install --registry=https://registry.npmmirror.com）
npm install

# 3. 启动
npm run dev
```

浏览器打开 **http://localhost:3000** 就能看到效果。

## 你要做的只有三件事

### ① 改网站名字和颜色
打开 `src/config/site.ts`，改这三行：

```ts
name: '你的网站名字',
primaryColor: '#你的品牌色',
payment.plans: [...]  // 改套餐名字和价格
```

### ② 写你自己的页面
在 `src/app/` 下面新建目录，想写什么写什么：
```
src/app/
├── my-page/page.tsx     ← 你自己加
└── ...                   ← 随便加
```

### ③ 用 UI 组件
```tsx
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
```

还想要酷炫动画？去 https://magicui.design 复制粘贴，框架已兼容。

## 目录结构

```
src/
├── config/site.ts          # ★ 唯一要改的配置
├── components/ui/          # shadcn/ui 组件
├── app/
│   ├── (auth)/             # 登录/注册 — 已配好，不用动
│   ├── (app)/              # 登录后的页面
│   │   ├── dashboard/      # ← 你的首页，清空重写
│   │   └── profile/        # 个人中心
│   └── api/                # 支付/认证 API — 已配好，不用动
├── lib/                    # 工具库 — 已配好，不用动
└── types/                  # 类型定义
```

## 技术栈

- **Next.js 16** + **TypeScript**
- **Tailwind CSS 4** + **shadcn/ui** + **Magic UI**
- **Supabase** 数据库 + 认证
- **阿里云 ECS** + **阿里云 RDS** 部署
