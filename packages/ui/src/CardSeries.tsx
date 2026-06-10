import { useState, type CSSProperties } from 'react';
import { theme } from './theme.js';
import { Badge } from './Badge.js';
import { ProgressBar } from './ProgressBar.js';

export interface CardSeriesProps {
  title: string;
  author?: string | null;
  coverUrl?: string | null;
  /** Affiche un badge "Local" ou "Synced". */
  synced?: boolean;
  /** Progression de lecture (0-100). Masquee si non fournie. */
  progressPercent?: number;
  chapterCount?: number;
  onClick?: () => void;
}

export function CardSeries({
  title,
  author,
  coverUrl,
  synced = false,
  progressPercent,
  chapterCount,
  onClick,
}: CardSeriesProps) {
  const [hover, setHover] = useState(false);

  const cardStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    background: theme.colors.card,
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    cursor: onClick ? 'pointer' : 'default',
    border: `1px solid ${theme.colors.border}`,
    boxShadow: hover ? theme.shadow.card : 'none',
    transform: hover ? 'translateY(-2px)' : 'none',
    transition: 'transform 140ms ease, box-shadow 140ms ease',
    fontFamily: theme.fontFamily,
  };

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={cardStyle}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '2 / 3',
          background: '#000',
        }}
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={title}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: theme.colors.textSecondary,
              fontSize: 32,
            }}
          >
            {title.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div style={{ position: 'absolute', top: 8, left: 8 }}>
          <Badge tone={synced ? 'synced' : 'local'}>{synced ? 'Synced' : 'Local'}</Badge>
        </div>
      </div>

      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div
          title={title}
          style={{
            color: theme.colors.textPrimary,
            fontSize: 14,
            fontWeight: 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </div>
        <div
          style={{
            color: theme.colors.textSecondary,
            fontSize: 12,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {author || (chapterCount != null ? `${chapterCount} chapitre(s)` : '\u00A0')}
        </div>
        {typeof progressPercent === 'number' ? (
          <div style={{ marginTop: 6 }}>
            <ProgressBar percent={progressPercent} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
