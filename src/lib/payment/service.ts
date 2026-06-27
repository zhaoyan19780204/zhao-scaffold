/**
 * 支付统一入口
 *
 * 根据 site.ts 中启用的支付方式，分发到对应 Provider。
 */

import type { PlanInfo } from '@/types';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { generateId } from '@/lib/utils';

interface PaymentRow {
  id: string;
  user_id: string;
  plan_id: string;
  plan_type: string;
  amount: number;
  status: string;
  provider: string;
  transaction_id: string | null;
  prepay_id: string | null;
  created_at: string;
  updated_at: string;
}

// ---- 创建订单 ----

interface CreateOrderInput {
  userId: string;
  planId: string;
  provider: 'wechat' | 'alipay' | 'stripe';
}

export async function createPaymentOrder(input: CreateOrderInput) {
  const admin = getSupabaseAdmin();
  const plan = getPlanById(input.planId);
  if (!plan) throw new Error('套餐不存在');

  const orderId = generateId();

  const { error } = await admin.from('payments').insert({
    id: orderId,
    user_id: input.userId,
    plan_id: input.planId,
    plan_type: input.planId,
    amount: plan.price,
    status: 'pending',
    provider: input.provider,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  if (error) throw error;
  return { orderId, amount: plan.price };
}

// ---- 查询支付记录 ----

export async function getPayment(orderId: string): Promise<PaymentRow | null> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('payments')
    .select('*')
    .eq('id', orderId)
    .single();

  if (error) return null;
  return data as PaymentRow | null;
}

// ---- 更新支付状态 (原子操作，防竞态) ----

export async function completePayment(orderId: string, transactionId: string): Promise<PaymentRow | null> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('payments')
    .update({
      status: 'completed',
      transaction_id: transactionId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId)
    .eq('status', 'pending')
    .select('*')
    .single();

  if (error) throw error;
  return data as PaymentRow | null;
}

// ---- 激活订阅 ----

export async function activateSubscription(userId: string, planId: string) {
  const plan = getPlanById(planId);
  if (!plan) throw new Error('套餐不存在');

  const admin = getSupabaseAdmin();
  const now = new Date();
  const endDate = new Date(now.getTime() + plan.days * 24 * 3600 * 1000);

  // 检查是否已有活跃订阅
  const { data: existing } = await admin
    .from('subscriptions')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'active')
    .maybeSingle();

  if (existing) {
    // 更新现有订阅（续期）
    const { error } = await admin
      .from('subscriptions')
      .update({
        plan_id: planId,
        tier: 'paid',
        end_date: endDate.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    // 创建新订阅
    const { error } = await admin.from('subscriptions').insert({
      user_id: userId,
      plan_id: planId,
      tier: 'paid',
      status: 'active',
      start_date: now.toISOString(),
      end_date: endDate.toISOString(),
    });
    if (error) throw error;
  }
}

// ---- 用户订单列表 ----

export async function getUserOrders(userId: string) {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('payments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

// ---- 套餐信息 ----

import { siteConfig } from '@/config/site';

export function getPlans(): readonly PlanInfo[] {
  return siteConfig.payment.plans;
}

export function getPlanById(planId: string): PlanInfo | undefined {
  return siteConfig.payment.plans.find(p => p.id === planId);
}
