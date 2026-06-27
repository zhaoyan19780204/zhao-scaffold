import { getSupabaseAdmin } from '@/lib/supabase/admin';
import type { PaymentRecord } from '@/types';

export async function getPaymentById(orderId: string): Promise<PaymentRecord | null> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('payments')
    .select('*')
    .eq('id', orderId)
    .single();

  if (error) return null;
  return data as unknown as PaymentRecord;
}

export async function getUserPayments(userId: string): Promise<PaymentRecord[]> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('payments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return [];
  return (data || []) as unknown as PaymentRecord[];
}
