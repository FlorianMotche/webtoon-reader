'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Badge, Button, ProgressBar, Spinner } from '@webtoon/ui';
import { readProgressPercent, type LocalChapter, type LocalSeries } from '@webtoon/shared';
import { getChaptersBySeries, getPage, getSeries } from '../../../lib/db';

export default function SeriesPage({ params }: { params: { seriesId: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [series, setSeries] = useState<LocalSeries | null>(null);
  const [chapters, setChapters] = useState<LocalChapter[]>([]);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    (async () => {
      const s = await getSeries(params.seriesId);
      if (!s) {
        if (!cancelled) setLoading(false);
        return;
      }
      const chs = await getChaptersBySeries(params.seriesId);
      if (s.coverPageId) {
        const page = await getPage(s.coverPageId);
        if (page) {
          url = URL.createObjectURL(page.blob);
        }
      }
      if (!cancelled) {
        setSeries(s);
        setChapters(chs);
        setCoverUrl(url);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [params.seriesId]);

  if (loading) {
    return (
      <div style={{ padding: 80, display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Chargement..." />
      </div>
    );
  }

  if (!series) {
    return (
      <div style={{ textAlign: 'center', padding: 64 }}>
        <p>Serie introuvable.</p>
        <Button onClick={() => router.push('/')}>Retour a la bibliotheque</Button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 28 }}>
        <div
          style={{
            width: 180,
            aspectRatio: '2 / 3',
            borderRadius: 12,
            overflow: 'hidden',
            background: '#000',
            flexShrink: 0,
          }}
        >
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt={series.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : null}
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <h1 style={{ margin: '0 0 8px', fontSize: 26 }}>{series.title}</h1>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <Badge tone="local">Local</Badge>
            <Badge tone="neutral">{series.status}</Badge>
            {series.genre ? <Badge tone="neutral">{series.genre}</Badge> : null}
          </div>
          {series.author ? (
            <p style={{ margin: '0 0 8px', color: 'var(--text-secondary)' }}>Par {series.author}</p>
          ) : null}
          {series.description ? (
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>{series.description}</p>
          ) : null}
          {chapters.length > 0 ? (
            <Button
              variant="primary"
              size="lg"
              style={{ marginTop: 12 }}
              onClick={() => router.push(`/reader/${chapters[0].id}`)}
            >
              Commencer la lecture
            </Button>
          ) : null}
        </div>
      </div>

      <h2 style={{ fontSize: 18 }}>Chapitres ({chapters.length})</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {chapters.map((c) => {
          const pct = readProgressPercent(c.readProgress, c.pageCount);
          return (
            <button
              key={c.id}
              onClick={() => router.push(`/reader/${c.id}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '12px 14px',
                cursor: 'pointer',
                textAlign: 'left',
                width: '100%',
                color: 'var(--text-primary)',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{c.title || `Chapitre ${c.number}`}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {c.pageCount} page(s)
                  {pct > 0 ? ` — ${pct}% lu` : ''}
                </div>
                {pct > 0 ? (
                  <div style={{ marginTop: 8, maxWidth: 240 }}>
                    <ProgressBar percent={pct} />
                  </div>
                ) : null}
              </div>
              <span style={{ color: 'var(--text-secondary)' }}>›</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
