/**
 * 短信发送适配器
 *
 * 支持阿里云和腾讯云短信服务。
 * 请先在 Supabase 中配置 Edge Function：
 *   - send-aliyun-sms（阿里云）
 *   - send-tencent-sms（腾讯云）
 */

interface SmsOptions {
  phone: string;
  code: string;
  signName?: string;
  templateCode?: string;
}

export async function sendSms(options: SmsOptions): Promise<void> {
  const provider = process.env.SMS_PROVIDER || 'aliyun';

  if (provider === 'aliyun') {
    await sendAliyunSms(options);
  } else if (provider === 'tencent') {
    await sendTencentSms(options);
  } else {
    throw new Error(`不支持的短信服务商: ${provider}`);
  }
}

async function sendAliyunSms({ phone, code, signName, templateCode }: SmsOptions) {
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-aliyun-sms`;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      phone,
      code,
      signName: signName || process.env.SMS_SIGN_NAME,
      templateCode: templateCode || process.env.SMS_TEMPLATE_CODE,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`短信发送失败: ${body}`);
  }
}

async function sendTencentSms({ phone, code, signName, templateCode }: SmsOptions) {
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-tencent-sms`;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ phone, code, signName, templateCode }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`短信发送失败: ${body}`);
  }
}
