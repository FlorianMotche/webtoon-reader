import type { CSSProperties } from 'react';
import { theme } from './theme.js';

export interface ProgressBarProps {
  /** Valeur entre 0 et 100. */
  percent: number;
  height?: number;
  color?: string;
  trackColor?: string;
  style?: CSSProperties;
}

export function ProgressBar({
  percent,
  height = 4,
  color = theme.colors.primary,
  trackColor = 'rgba(255,255,255,0.12)',
  style,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        width: '100%',
        height,
        background: trackColor,
        borderRadius: theme.radius.pill,
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          width: `${clamped}%`,
          height: '100%',
          background: color,
          transition: 'width 160ms ease',
        }}
      />
    </div>
  );
}
