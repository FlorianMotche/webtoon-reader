import type { CSSProperties, ReactNode } from 'react';

export interface LibraryGridProps {
  children: ReactNode;
  /** Largeur minimale d'une carte (px). */
  minCardWidth?: number;
  gap?: number;
  style?: CSSProperties;
}

/** Grille responsive avec auto-fill — les cartes se reorganisent selon la largeur. */
export function LibraryGrid({ children, minCardWidth = 160, gap = 16, style }: LibraryGridProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill, minmax(${minCardWidth}px, 1fr))`,
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
