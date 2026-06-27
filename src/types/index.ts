// ============================================================
// 脚手架全局类型定义
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface UserProfile {
  id: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
}

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface PaymentRecord {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  status: PaymentStatus;
  provider: 'wechat' | 'alipay' | 'stripe';
  transactionId: string | null;
  prepayId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlanInfo {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly days: number;
  readonly popular: boolean;
  readonly features: readonly string[];
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  tier: 'free' | 'paid';
  status: 'active' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
}
