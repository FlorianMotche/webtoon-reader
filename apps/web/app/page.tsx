'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, CardSeries, EmptyState, LibraryGrid, Spinner } from '@webtoon/ui';
import { readProgressPercent, type LocalSeries } from '@webtoon/shared';
import { getAllSeries, getChaptersBySeries, getPage, deleteSeries } from '../lib/db';

type SortKey = 'title' | 'added' | 'lastRead';

interface SeriesCardData {
  series: LocalSeries;
  coverUrl: string | null;
  chapterCount: number;
  progressPercent: number;
}

export default function LibraryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<SeriesCardData[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>('added');

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];

    (async () => {
      const seriesList = await getAllSeries();
      const data: SeriesCardData[] = [];
      for (const series of seriesList) {
        const chapters = await getChaptersBySeries(series.id);
        const totalPages = chapters.reduce((sum, c) => sum + c.pageCount, 0);
        const readPages = chapters.reduce((sum, c) => sum + c.readProgress, 0);
        let coverUrl: string | null = null;
        if (series.coverPageId) {
          const page = await getPage(series.coverPageId);
          if (page) {
            coverUrl = URL.createObjectURL(page.blob);
            urls.push(coverUrl);
          }
        }
        data.push({
          series,
          coverUrl,
          chapterCount: chapters.length,
          progressPercent: readProgressPercent(readPages, totalPages),
        });
      }
      if (!cancelled) {
        setItems(data);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => {
      if (sortKey === 'title') return a.series.title.localeCompare(b.series.title);
      if (sortKey === 'lastRead') {
        const av = a.series.lastReadAt ? Date.parse(a.series.lastReadAt) : 0;
        const bv = b.series.lastReadAt ? Date.parse(b.series.lastReadAt) : 0;
        return bv - av;
      }
      return Date.parse(b.series.createdAt) - Date.parse(a.series.createdAt);
    });
    return copy;
  }, [items, sortKey]);

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Supprimer "${title}" et tous ses chapitres ?`)) return;
    await deleteSeries(id);
    setItems((prev) => prev.filter((i) => i.series.id !== id));
  }

  if (loading) {
    return (
      <div style={{ padding: 80, display: 'flex', justifyContent: 'center' }}>
        <Spinner label="Chargement de la bibliotheque..." />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon="📚"
        title="Votre bibliotheque est vide"
        description="Importez une archive ZIP/CBZ ou des images pour creer votre premiere serie. Tout reste stocke localement sur cet appareil."
        action={
          <Link href="/import">
            <Button variant="primary" size="lg">
              Importer du contenu
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <h1 style={{ margin: 0, fontSize: 22 }}>
          Bibliotheque{' '}
          <span style={{ color: 'var(--text-secondary)', fontSize: 14, fontWeight: 400 }}>
            ({items.length})
          </span>
        </h1>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <span style={{ color: 'var(--text-secondary)' }}>Trier par</span>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            style={{ width: 'auto' }}
          >
            <option value="added">Date d&apos;ajout</option>
            <option value="title">Titre</option>
            <option value="lastRead">Derniere lecture</option>
          </select>
        </label>
      </div>

      <LibraryGrid>
        {sorted.map(({ series, coverUrl, chapterCount, progressPercent }) => (
          <div key={series.id} style={{ position: 'relative' }}>
            <CardSeries
              title={series.title}
              author={series.author}
              coverUrl={coverUrl}
              chapterCount={chapterCount}
              progressPercent={progressPercent}
              onClick={() => router.push(`/series/${series.id}`)}
            />
            <button
              aria-label="Supprimer la serie"
              onClick={() => handleDelete(series.id, series.title)}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'rgba(0,0,0,0.6)',
                border: 'none',
                color: '#fff',
                borderRadius: 8,
                width: 28,
                height: 28,
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </LibraryGrid>
    </div>
  );
}
