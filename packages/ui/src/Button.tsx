import type { ButtonHTMLAttributes, CSSProperties } from 'react';
import { theme } from './theme.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const SIZES: Record<ButtonSize, CSSProperties> = {
  sm: { padding: '6px 12px', fontSize: 13 },
  md: { padding: '10px 16px', fontSize: 14 },
  lg: { padding: '14px 22px', fontSize: 16 },
};

function variantStyle(variant: ButtonVariant): CSSProperties {
  switch (variant) {
    case 'primary':
      return { background: theme.colors.primary, color: theme.colors.onAccent };
    case 'secondary':
      return { background: theme.colors.secondary, color: theme.colors.onAccent };
    case 'danger':
      return { background: theme.colors.error, color: theme.colors.onAccent };
    case 'ghost':
    default:
      return {
        background: 'transparent',
        color: theme.colors.textPrimary,
        border: `1px solid ${theme.colors.border}`,
      };
  }
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  style,
  disabled,
  ...rest
}: ButtonProps) {
  const composed: CSSProperties = {
    fontFamily: theme.fontFamily,
    fontWeight: 600,
    border: 'none',
    borderRadius: theme.radius.md,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : undefined,
    transition: 'filter 120ms ease, opacity 120ms ease',
    ...SIZES[size],
    ...variantStyle(variant),
    ...style,
  };
  return <button style={composed} disabled={disabled} {...rest} />;
}
