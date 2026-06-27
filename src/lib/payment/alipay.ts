/**
 * 支付宝支付 — 电脑网站 & 手机网站
 *
 * 文档：https://opendocs.alipay.com/open/270/105902
 */

import crypto from 'crypto';

// ---- 配置 ----

export interface AlipayConfig {
  appId: string;
  privateKey: string;       // 应用私钥 (PEM)
  publicKey: string;        // 支付宝公钥 (PEM)
}

export function getAlipayConfig(): AlipayConfig {
  const config = {
    appId: process.env.ALIPAY_APP_ID || '',
    privateKey: process.env.ALIPAY_PRIVATE_KEY || '',
    publicKey: process.env.ALIPAY_PUBLIC_KEY || '',
  };

  for (const [key, val] of Object.entries(config)) {
    if (!val) throw new Error(`支付宝配置缺失: ${key}`);
  }

  return config;
}

const ALIPAY_GATEWAY = 'https://openapi.alipay.com/gateway.do';

// ---- 页面跳转支付 ----

interface PagePayParams {
  outTradeNo: string;
  totalAmount: number;       // 元
  subject: string;
  body?: string;
  returnUrl?: string;
  notifyUrl: string;
}

export function createPagePayForm(params: PagePayParams): { url: string } {
  const config = getAlipayConfig();

  const bizContent = JSON.stringify({
    out_trade_no: params.outTradeNo,
    product_code: 'FAST_INSTANT_TRADE_PAY',
    total_amount: params.totalAmount.toFixed(2),
    subject: params.subject,
    body: params.body || params.subject,
  });

  const requestParams: Record<string, string> = {
    app_id: config.appId,
    method: 'alipay.trade.page.pay',
    format: 'JSON',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
    version: '1.0',
    notify_url: params.notifyUrl,
    return_url: params.returnUrl || '',
    biz_content: bizContent,
  };

  requestParams.sign = signRSA2(requestParams, config.privateKey);

  // 构建 GET 请求 URL
  const queryString = Object.entries(requestParams)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  return { url: `${ALIPAY_GATEWAY}?${queryString}` };
}

// ---- RSA2 签名 ----

function signRSA2(params: Record<string, string>, privateKey: string): string {
  // 过滤空值和 sign，按 key 排序
  const keys = Object.keys(params)
    .filter(k => k !== 'sign' && params[k] !== undefined && params[k] !== '')
    .sort();

  const signStr = keys.map(k => `${k}=${params[k]}`).join('&');

  const sign = crypto.createSign('SHA256');
  sign.update(signStr);
  sign.end();
  return sign.sign(privateKey, 'base64');
}

// ---- 回调签名验证 ----

export function verifyAlipayNotifySignature(params: Record<string, string>): boolean {
  const config = getAlipayConfig();
  const receivedSign = params.sign;
  if (!receivedSign) return false;

  // 使用支付宝公钥验证签名
  const keys = Object.keys(params)
    .filter(k => k !== 'sign' && k !== 'sign_type' && params[k] !== undefined && params[k] !== '')
    .sort();

  const signStr = keys.map(k => `${k}=${params[k]}`).join('&');

  const verify = crypto.createVerify('SHA256');
  verify.update(signStr);
  verify.end();
  return verify.verify(config.publicKey, receivedSign, 'base64');
}
