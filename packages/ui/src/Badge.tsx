import type { CSSProperties, ReactNode } from 'react';
import { theme } from './theme.js';

export type BadgeTone = 'local' | 'synced' | 'neutral';

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

function toneStyle(tone: BadgeTone): CSSProperties {
  switch (tone) {
    case 'local':
      return { background: 'rgba(187, 134, 252, 0.18)', color: theme.colors.primary };
    case 'synced':
      return { background: 'rgba(3, 218, 198, 0.18)', color: theme.colors.secondary };
    case 'neutral':
    default:
      return { background: 'rgba(255,255,255,0.08)', color: theme.colors.textSecondary };
  }
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  const style: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    fontFamily: theme.fontFamily,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    padding: '3px 8px',
    borderRadius: theme.radius.pill,
    ...toneStyle(tone),
  };
  return <span style={style}>{children}</span>;
}
