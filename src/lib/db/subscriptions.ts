import { getSupabaseAdmin } from '@/lib/supabase/admin';
import type { Subscription } from '@/types';

export async function getUserSubscription(userId: string): Promise<Subscription | null> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .maybeSingle();

  if (error || !data) return null;
  return data as unknown as Subscription;
}
