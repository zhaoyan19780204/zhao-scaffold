import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/service';
import { getPayment, getPlanById } from '@/lib/payment/service';
import { createJsapiOrder, signJsapiPaySign, getWechatConfig, generateNonce } from '@/lib/payment/wechat';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
    }

    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ success: false, error: '缺少 orderId' }, { status: 400 });
    }

    // 查询支付记录并校验归属
    const payment = await getPayment(orderId);
    if (!payment) {
      return NextResponse.json({ success: false, error: '支付记录不存在' }, { status: 404 });
    }
    if (payment.user_id !== user.id) {
      return NextResponse.json({ success: false, error: '无权访问' }, { status: 403 });
    }
    if (payment.status !== 'pending') {
      return NextResponse.json({ success: false, error: '支付状态不正确' }, { status: 400 });
    }

    // 获取 openid（需要先建立 wechat_users 映射）
    const admin = getSupabaseAdmin();
    const { data: wxQuery } = await admin
      .from('wechat_users')
      .select('openid')
      .eq('user_id', user.id)
      .maybeSingle();

    const wxUser = wxQuery as { openid: string } | null;
    if (!wxUser?.openid) {
      return NextResponse.json({ success: false, error: '未绑定微信' }, { status: 400 });
    }

    const config = getWechatConfig();
    const plan = getPlanById(payment.plan_id);
    const outTradeNo = orderId.replace(/-/g, '');
    const amountTotal = Math.round(Number(payment.amount) * 100);
    const notifyUrl = `${process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin}/api/payment/wechat/notify`;

    // 调用微信 JSAPI 下单
    const wxData = await createJsapiOrder({
      appId: config.appId,
      openId: wxUser.openid,
      description: plan?.name || '会员订阅',
      outTradeNo,
      amountTotal,
      notifyUrl,
    });

    // 存储 prepay_id
    await admin.from('payments')
      .update({ prepay_id: wxData.prepay_id, updated_at: new Date().toISOString() })
      .eq('id', orderId);

    // 生成 JSAPI 调起支付签名
    const timeStamp = String(Math.floor(Date.now() / 1000));
    const nonceStr = generateNonce();
    const paySign = signJsapiPaySign(config.appId, wxData.prepay_id, timeStamp, nonceStr);

    return NextResponse.json({
      success: true,
      data: {
        appId: config.appId,
        timeStamp,
        nonceStr,
        package: `prepay_id=${wxData.prepay_id}`,
        signType: 'RSA',
        paySign,
      },
    });
  } catch (err: unknown) {
    console.error('[WeChat JSAPI] 下单失败:', err instanceof Error ? err.message : err);
    return NextResponse.json({ success: false, error: '下单失败' }, { status: 502 });
  }
}

// Re-export helper for wechat.ts
export { generateNonce } from '@/lib/payment/wechat';
