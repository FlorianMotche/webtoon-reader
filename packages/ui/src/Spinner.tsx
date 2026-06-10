import { theme } from './theme.js';

export interface SpinnerProps {
  size?: number;
  label?: string;
}

export function Spinner({ size = 28, label }: SpinnerProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        color: theme.colors.textSecondary,
        fontFamily: theme.fontFamily,
        fontSize: 13,
      }}
    >
      <span
        aria-hidden
        style={{
          width: size,
          height: size,
          border: `3px solid rgba(255,255,255,0.15)`,
          borderTopColor: theme.colors.primary,
          borderRadius: '50%',
          display: 'inline-block',
          animation: 'wt-spin 0.8s linear infinite',
        }}
      />
      {label ? <span>{label}</span> : null}
      <style>{`@keyframes wt-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
