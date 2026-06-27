'use client';

import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  loading: boolean;
}

export function useAuth(): AuthState & { refresh: () => Promise<void> } {
  const supabase = getSupabaseClient();
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    setState({ user: data.user, loading: false });
  }, [supabase]);

  useEffect(() => {
    refresh();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ user: session?.user ?? null, loading: false });
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, [supabase, refresh]);

  return { ...state, refresh };
}
