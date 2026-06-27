// ============================================================
// Supabase 数据库类型定义
// 与 supabase/migrations/ 中的表结构一一对应
// ============================================================

export interface Database {
  public: {
    Tables: {
      payments: {
        Row: {
          id: string;
          user_id: string;
          plan_id: string;
          plan_type: string;
          amount: number;
          status: 'pending' | 'completed' | 'failed' | 'refunded';
          provider: 'wechat' | 'alipay' | 'stripe';
          transaction_id: string | null;
          prepay_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_id: string;
          plan_type: string;
          amount: number;
          status?: string;
          provider: string;
          transaction_id?: string;
          prepay_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: string;
          transaction_id?: string;
          prepay_id?: string;
          updated_at?: string;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_id: string;
          tier: string;
          status: 'active' | 'expired' | 'canceled';
          start_date: string;
          end_date: string;
          monthly_expense_limit: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_id: string;
          tier?: string;
          status?: string;
          start_date?: string;
          end_date: string;
          monthly_expense_limit?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          plan_id?: string;
          tier?: string;
          status?: string;
          end_date?: string;
          monthly_expense_limit?: number;
          updated_at?: string;
        };
      };
    };
  };
}
