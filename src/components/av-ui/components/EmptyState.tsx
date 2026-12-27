import React from 'react';
import { clsx } from 'clsx';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-default bg-surface-card/85 px-6 py-14 text-center shadow-xs',
        className,
      )}
    >
      {icon && <div className="mb-3 text-brand-400">{icon}</div>}
      <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
