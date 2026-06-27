/**
 * 环境变量校验 —— 启动时检查必需变量是否存在，缺失则打印明确错误。
 * 此文件在 layout.tsx 或 middleware.ts 中被引用，仅在服务器端执行。
 */

const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
] as const;

const optionalEnvVars = [
  'NEXT_PUBLIC_SITE_URL',
  'NEXT_PUBLIC_SITE_NAME',
  'WECHAT_APP_ID',
  'WECHAT_MCH_ID',
  'WECHAT_API_KEY_V3',
  'ALIPAY_APP_ID',
  'STRIPE_SECRET_KEY',
  'COZE_API_TOKEN',
  'COZE_BOT_ID',
  'BAIDU_OCR_API_KEY',
  'BAIDU_OCR_SECRET_KEY',
] as const;

let checked = false;

export function validateEnv(): void {
  if (checked) return;
  checked = true;

  const missing: string[] = [];

  for (const key of requiredEnvVars) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    const msg =
      `\n[脚手架] 缺少必需的环境变量：\n` +
      missing.map(k => `  - ${k}`).join('\n') +
      `\n请复制 .env.example 为 .env.local 并填入真实值。\n`;
    console.error(msg);
    throw new Error(msg);
  }

  const warnings: string[] = [];
  for (const key of optionalEnvVars) {
    if (!process.env[key]) {
      warnings.push(key);
    }
  }

  if (warnings.length > 0) {
    console.warn(
      `[脚手架] 以下可选环境变量未设置：\n` +
      warnings.map(k => `  - ${k}`).join('\n')
    );
  }
}
