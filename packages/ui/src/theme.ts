import { COLORS, FONT_FAMILY } from '@webtoon/shared';

export const theme = {
  colors: COLORS,
  fontFamily: FONT_FAMILY,
  radius: {
    sm: 6,
    md: 10,
    lg: 16,
    pill: 999,
  },
  spacing: (n: number) => n * 4,
  shadow: {
    card: '0 2px 8px rgba(0, 0, 0, 0.4)',
  },
} as const;

export type Theme = typeof theme;
export { COLORS, FONT_FAMILY };
