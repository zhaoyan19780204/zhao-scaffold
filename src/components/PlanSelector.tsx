'use client';

import { siteConfig } from '@/config/site';

const plans = siteConfig.payment.plans;

interface Props {
  selectedId: string;
  onSelect: (planId: string) => void;
}

export default function PlanSelector({ selectedId, onSelect }: Props) {
  return (
    <div className="space-y-3">
      {plans.map(plan => (
        <div
          key={plan.id}
          className={`rounded-lg border p-4 cursor-pointer transition-colors ${
            selectedId === plan.id
              ? 'border-primary bg-primary/5 ring-1 ring-primary'
              : 'hover:border-gray-400'
          }`}
          onClick={() => onSelect(plan.id)}
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium">{plan.name}</span>
              {plan.popular && (
                <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                  推荐
                </span>
              )}
            </div>
            <span className="text-lg font-bold">¥{plan.price}</span>
          </div>
          <div className="mt-2 flex gap-2 flex-wrap">
            {plan.features.map(f => (
              <span key={f} className="text-xs text-muted-foreground">
                {f}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
