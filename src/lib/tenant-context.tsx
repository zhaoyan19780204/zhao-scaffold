'use client';

import { createContext, useContext, ReactNode } from 'react';
import type { TenantConfig } from '@/lib/tenant';

const TenantContext = createContext<TenantConfig | null>(null);

export function TenantProvider({
  tenant,
  children,
}: {
  tenant: TenantConfig | null;
  children: ReactNode;
}) {
  return (
    <TenantContext.Provider value={tenant}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantConfig | null {
  return useContext(TenantContext);
}
