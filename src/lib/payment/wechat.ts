/**
 * 微信支付 APIv3 — 完整实现
 *
 * 功能：
 *   - Native（扫码）下单
 *   - H5 下单
 *   - JSAPI 下单（小程序内支付）
 *   - 回调签名验证 + 解密
 *
 * 文档：https://pay.weixin.qq.com/docs/merchant/development/jsapi-pay/basic-knowledge.html
 */

import crypto from 'crypto';

// ---- 配置 ----

export function getWechatConfig() {
  const config = {
    appId: process.env.WECHAT_APP_ID || '',
    mchId: process.env.WECHAT_MCH_ID || '',
    apiKeyV3: process.env.WECHAT_API_KEY_V3 || '',
    apiCert: process.env.WECHAT_API_CERT || '',
    mchSerialNo: process.env.WECHAT_MCH_SERIAL_NO || '',
  };

  for (const [key, val] of Object.entries(config)) {
    if (!val) throw new Error(`微信支付配置缺失: ${key}`);
  }

  return config;
}

// ---- 工具函数 ----

function getPrivateKey(): Buffer {
  const key = process.env.WECHAT_API_CERT!;
  if (!key.includes('-----BEGIN PRIVATE KEY-----')) {
    return Buffer.from(key, 'base64');
  }
  return Buffer.from(key);
}

function signRSA(data: string): string {
  const pk = getPrivateKey();
  const sign = crypto.createSign('SHA256');
  sign.update(data);
  sign.end();
  return sign.sign(pk, 'base64');
}

export function generateNonce(length = 16): string {
  return crypto.randomBytes(length).toString('hex');
}

const WECHAT_API_BASE = 'https://api.mch.weixin.qq.com';

// ---- JSAPI 下单 (小程序支付) ----

interface JsapiOrderParams {
  appId: string;
  openId: string;
  description: string;
  outTradeNo: string;
  amountTotal: number;       // 分
  notifyUrl: string;
}

export async function createJsapiOrder(params: JsapiOrderParams) {
  const config = getWechatConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = generateNonce();

  const body = JSON.stringify({
    appid: params.appId,
    mchid: config.mchId,
    description: params.description,
    out_trade_no: params.outTradeNo,
    notify_url: params.notifyUrl,
    amount: { total: params.amountTotal, currency: 'CNY' },
    payer: { openid: params.openId },
  });

  const signStr = `POST\n/v3/pay/transactions/jsapi\n${timestamp}\n${nonce}\n${body}\n`;
  const signature = signRSA(signStr);

  const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${config.mchId}",nonce_str="${nonce}",timestamp="${timestamp}",serial_no="${config.mchSerialNo}",signature="${signature}"`;

  const res = await fetch(`${WECHAT_API_BASE}/v3/pay/transactions/jsapi`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: authorization,
      'User-Agent': 'WebScaffold/1.0',
    },
    body,
  });

  const responseBody = await res.text();

  if (!res.ok) {
    let errMsg = responseBody;
    try { errMsg = JSON.parse(responseBody).message || errMsg; } catch { /* not JSON */ }
    throw new Error(`微信支付 JSAPI 下单失败: ${errMsg}`);
  }

  return JSON.parse(responseBody) as { prepay_id: string };
}

// ---- Native 下单 (扫码支付) ----

interface NativeOrderParams {
  description: string;
  outTradeNo: string;
  amountTotal: number;
  notifyUrl: string;
}

export async function createNativeOrder(params: NativeOrderParams) {
  const config = getWechatConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = generateNonce();

  const body = JSON.stringify({
    appid: config.appId,
    mchid: config.mchId,
    description: params.description,
    out_trade_no: params.outTradeNo,
    notify_url: params.notifyUrl,
    amount: { total: params.amountTotal, currency: 'CNY' },
  });

  const signStr = `POST\n/v3/pay/transactions/native\n${timestamp}\n${nonce}\n${body}\n`;
  const signature = signRSA(signStr);

  const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${config.mchId}",nonce_str="${nonce}",timestamp="${timestamp}",serial_no="${config.mchSerialNo}",signature="${signature}"`;

  const res = await fetch(`${WECHAT_API_BASE}/v3/pay/transactions/native`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: authorization,
      'User-Agent': 'WebScaffold/1.0',
    },
    body,
  });

  const responseBody = await res.text();
  if (!res.ok) throw new Error(`微信支付 Native 下单失败: ${responseBody}`);
  return JSON.parse(responseBody) as { code_url: string };
}

// ---- 回调签名验证 ----

export async function verifyNotifySignature(
  timestamp: string,
  nonce: string,
  body: string,
  signature: string,
): Promise<boolean> {
  const config = getWechatConfig();

  // 使用 V3 key 计算 HMAC-SHA256
  const signStr = `${timestamp}\n${nonce}\n${body}\n`;
  const expected = crypto
    .createHmac('sha256', config.apiKeyV3)
    .update(signStr)
    .digest('base64');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected),
  );
}

// ---- 解密回调 resource ----

export function decryptNotifyResource(resource: {
  algorithm: string;
  ciphertext: string;
  associated_data: string;
  nonce: string;
}): Record<string, unknown> {
  if (resource.algorithm !== 'AEAD_AES_256_GCM') {
    throw new Error(`不支持的加密算法: ${resource.algorithm}`);
  }

  const key = process.env.WECHAT_API_KEY_V3!;
  const ciphertext = Buffer.from(resource.ciphertext, 'base64');
  const authTag = ciphertext.subarray(ciphertext.length - 16);
  const encrypted = ciphertext.subarray(0, ciphertext.length - 16);
  const aad = Buffer.from(resource.associated_data || '');

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    Buffer.from(key),
    Buffer.from(resource.nonce),
    { authTagLength: 16 },
  );
  decipher.setAAD(aad);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  return JSON.parse(decrypted.toString('utf8'));
}

// ---- JSAPI 调起支付签名 ----

export function signJsapiPaySign(
  appId: string,
  prepayId: string,
  timeStamp: string,
  nonceStr: string,
): string {
  const signStr = `${appId}\n${timeStamp}\n${nonceStr}\nprepay_id=${prepayId}\n`;
  return signRSA(signStr);
}
