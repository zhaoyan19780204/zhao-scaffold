/**
 * ★ 学员只需改这一个文件 ★
 *
 * 改你网站的名字、颜色、套餐价格就行。
 * 密钥全部走环境变量（.env），这个文件里没有密钥。
 */

export const siteConfig = {
  // ---- 你的网站名字 ----
  name: '我的网站',
  tagline: '我的网站标语',
  description: '我的网站描述',

  // ---- 品牌色（改成你自己的颜色） ----
  brand: {
    primaryColor: '#F59E0B',
    logo: '/logo.svg',
    favicon: '/favicon.ico',
  },

  // ---- 认证方式 ----
  auth: {
    email: false,
    phone: true,
    phoneAsEmailDomain: 'user.local',
    sms: {
      provider: 'aliyun' as 'aliyun' | 'tencent',
      signName: '',
      templateCode: '',
    },
  },

  // ---- 支付 ----
  payment: {
    providers: {
      wechat: { enabled: false },
      alipay: { enabled: false },
      stripe: { enabled: false },
    },
    plans: [
      {
        id: 'monthly',
        name: '月度会员',
        price: 39,
        days: 30,
        popular: false,
        features: ['核心功能', '基础支持'],
      },
      {
        id: 'annual',
        name: '年度会员',
        price: 199,
        days: 365,
        popular: true,
        features: ['全部功能', '优先支持', '专属社群'],
      },
    ],
  },

  // ---- 功能开关 ----
  features: {
    invite: false,
    export: true,
    comments: false,
  },
} as const;

export type SiteConfig = typeof siteConfig;
