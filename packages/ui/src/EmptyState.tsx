import type { ReactNode } from 'react';
import { theme } from './theme.js';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 12,
        padding: '64px 24px',
        color: theme.colors.textSecondary,
        fontFamily: theme.fontFamily,
      }}
    >
      {icon ? <div style={{ fontSize: 48, opacity: 0.8 }}>{icon}</div> : null}
      <div style={{ fontSize: 18, fontWeight: 700, color: theme.colors.textPrimary }}>{title}</div>
      {description ? <div style={{ maxWidth: 420, lineHeight: 1.5 }}>{description}</div> : null}
      {action ? <div style={{ marginTop: 8 }}>{action}</div> : null}
    </div>
  );
}
