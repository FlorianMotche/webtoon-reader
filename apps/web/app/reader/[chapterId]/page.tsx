'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from '@webtoon/ui';
import {
  READER_PRELOAD_AHEAD,
  READING_POSITION_SAVE_INTERVAL_MS,
  ReaderMode,
  type LocalChapter,
  type LocalPage,
} from '@webtoon/shared';
import {
  getChapter,
  getChaptersBySeries,
  getPagesByChapter,
  getPosition,
  getSeries,
  putChapter,
  putPosition,
  putSeries,
} from '../../../lib/db';

const MODE_STORAGE_KEY = 'webtoon:reader-mode';

export default function ReaderPage({ params }: { params: { chapterId: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [chapter, setChapter] = useState<LocalChapter | null>(null);
  const [pages, setPages] = useState<LocalPage[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [siblings, setSiblings] = useState<LocalChapter[]>([]);
  const [mode, setMode] = useState<ReaderMode>(ReaderMode.SCROLL);
  const [currentPage, setCurrentPage] = useState(1);
  const [chromeVisible, setChromeVisible] = useState(true);

  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pagedContainerRef = useRef<HTMLDivElement>(null);
  const initialPageRef = useRef(1);

  // Charger le mode prefere.
  useEffect(() => {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === ReaderMode.PAGED || saved === ReaderMode.SCROLL) {
      setMode(saved);
    }
  }, []);

  // Chargement des donnees.
  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];
    (async () => {
      setLoading(true);
      const ch = await getChapter(params.chapterId);
      if (!ch) {
        if (!cancelled) setLoading(false);
        return;
      }
      const [pgs, sibs, pos] = await Promise.all([
        getPagesByChapter(params.chapterId),
        getChaptersBySeries(ch.seriesId),
        getPosition(params.chapterId),
      ]);
      const objectUrls = pgs.map((p) => {
        const u = URL.createObjectURL(p.blob);
        created.push(u);
        return u;
      });
      const startPage = pos ? Math.min(pos.pageNumber, pgs.length) : 1;
      initialPageRef.current = Math.max(1, startPage);
      if (!cancelled) {
        setChapter(ch);
        setPages(pgs);
        setUrls(objectUrls);
        setSiblings(sibs);
        setCurrentPage(initialPageRef.current);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [params.chapterId]);

  const pageCount = pages.length;

  // Persistance debouncee de la position de lecture.
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persistPosition = useCallback(
    (page: number) => {
      if (!chapter) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        const now = new Date().toISOString();
        await putPosition({ chapterId: chapter.id, pageNumber: page, updatedAt: now });
        if (page > chapter.readProgress) {
          const updated = { ...chapter, readProgress: page, updatedAt: now };
          setChapter(updated);
          await putChapter(updated);
        }
        const series = await getSeries(chapter.seriesId);
        if (series) {
          await putSeries({ ...series, lastReadAt: now, updatedAt: now });
        }
      }, READING_POSITION_SAVE_INTERVAL_MS);
    },
    [chapter],
  );

  useEffect(() => {
    if (!loading && pageCount > 0) persistPosition(currentPage);
  }, [currentPage, loading, pageCount, persistPosition]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  // Mode SCROLL : detecter la page courante via IntersectionObserver.
  useEffect(() => {
    if (mode !== ReaderMode.SCROLL || loading || pageCount === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const idx = Number((visible.target as HTMLElement).dataset.index);
          if (!Number.isNaN(idx)) setCurrentPage(idx + 1);
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );
    scrollRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [mode, loading, pageCount]);

  // Restaurer la position en mode SCROLL apres rendu.
  useEffect(() => {
    if (mode !== ReaderMode.SCROLL || loading || pageCount === 0) return;
    const target = scrollRefs.current[initialPageRef.current - 1];
    if (target) target.scrollIntoView({ block: 'start' });
    // une seule fois apres chargement
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, mode]);

  const goToPage = useCallback(
    (page: number) => {
      const clamped = Math.max(1, Math.min(pageCount, page));
      setCurrentPage(clamped);
      if (mode === ReaderMode.SCROLL) {
        scrollRefs.current[clamped - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [mode, pageCount],
  );

  // Navigation clavier (mode PAGED).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        goToPage(currentPage + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        goToPage(currentPage - 1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentPage, goToPage]);

  function toggleMode() {
    const next = mode === ReaderMode.SCROLL ? ReaderMode.PAGED : ReaderMode.SCROLL;
    setMode(next);
    window.localStorage.setItem(MODE_STORAGE_KEY, next);
  }

  const currentIndex = currentPage - 1;
  const siblingIndex = useMemo(
    () => siblings.findIndex((c) => c.id === params.chapterId),
    [siblings, params.chapterId],
  );
  const prevChapter = siblingIndex > 0 ? siblings[siblingIndex - 1] : null;
  const nextChapter =
    siblingIndex >= 0 && siblingIndex < siblings.length - 1 ? siblings[siblingIndex + 1] : null;

  if (loading) {
    return (
      <FullScreen>
        <Spinner label="Chargement du chapitre..." />
      </FullScreen>
    );
  }

  if (!chapter || pageCount === 0) {
    return (
      <FullScreen>
        <p>Chapitre introuvable ou vide.</p>
        <button onClick={() => router.back()} style={navBtnStyle}>
          Retour
        </button>
      </FullScreen>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        zIndex: 50,
        overflow: 'hidden',
      }}
    >
      {/* Barre superieure */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.85), rgba(0,0,0,0))',
          opacity: chromeVisible ? 1 : 0,
          pointerEvents: chromeVisible ? 'auto' : 'none',
          transition: 'opacity 200ms ease',
        }}
      >
        <button onClick={() => router.push(`/series/${chapter.seriesId}`)} style={navBtnStyle}>
          ‹ Retour
        </button>
        <span style={{ fontSize: 14, color: '#fff' }}>
          {chapter.title || `Chapitre ${chapter.number}`}
        </span>
        <button onClick={toggleMode} style={navBtnStyle}>
          {mode === ReaderMode.SCROLL ? 'Mode page' : 'Mode scroll'}
        </button>
      </div>

      {/* Contenu */}
      {mode === ReaderMode.SCROLL ? (
        <div
          onClick={() => setChromeVisible((v) => !v)}
          style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}
        >
          <div style={{ maxWidth: 800, margin: '0 auto', paddingTop: 48 }}>
            {urls.map((url, i) => (
              <div
                key={pages[i].id}
                data-index={i}
                ref={(el) => {
                  scrollRefs.current[i] = el;
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Page ${i + 1}`}
                  loading={i < initialPageRef.current + READER_PRELOAD_AHEAD ? 'eager' : 'lazy'}
                  style={{ width: '100%', display: 'block' }}
                />
              </div>
            ))}
            <div style={{ height: 80 }} />
          </div>
        </div>
      ) : (
        <div
          ref={pagedContainerRef}
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* Zones tactiles */}
          <TapZone side="left" onClick={() => goToPage(currentPage - 1)} />
          <button
            onClick={() => setChromeVisible((v) => !v)}
            aria-label="Afficher les controles"
            style={{
              position: 'absolute',
              left: '33%',
              right: '33%',
              top: 0,
              bottom: 0,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
          />
          <TapZone side="right" onClick={() => goToPage(currentPage + 1)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={urls[currentIndex]}
            alt={`Page ${currentPage}`}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
          {/* Preload des pages suivantes */}
          <div style={{ display: 'none' }}>
            {urls.slice(currentIndex + 1, currentIndex + 1 + READER_PRELOAD_AHEAD).map((u, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={u} alt="" />
            ))}
          </div>
        </div>
      )}

      {/* Barre inferieure : progression + navigation chapitres */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          padding: '12px 16px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0))',
          opacity: chromeVisible ? 1 : 0,
          pointerEvents: chromeVisible ? 'auto' : 'none',
          transition: 'opacity 200ms ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#fff',
            fontSize: 13,
            marginBottom: 8,
          }}
        >
          <button
            onClick={() => prevChapter && router.push(`/reader/${prevChapter.id}`)}
            disabled={!prevChapter}
            style={{ ...navBtnStyle, opacity: prevChapter ? 1 : 0.4 }}
          >
            ‹ Chap.
          </button>
          <input
            type="range"
            min={1}
            max={pageCount}
            value={currentPage}
            onChange={(e) => goToPage(Number(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={{ minWidth: 64, textAlign: 'right' }}>
            {currentPage} / {pageCount}
          </span>
          <button
            onClick={() => nextChapter && router.push(`/reader/${nextChapter.id}`)}
            disabled={!nextChapter}
            style={{ ...navBtnStyle, opacity: nextChapter ? 1 : 0.4 }}
          >
            Chap. ›
          </button>
        </div>
      </div>
    </div>
  );
}

function TapZone({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
  return (
    <button
      aria-label={side === 'left' ? 'Page precedente' : 'Page suivante'}
      onClick={onClick}
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        [side]: 0,
        width: '33%',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
      }}
    />
  );
}

function FullScreen({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        zIndex: 50,
      }}
    >
      {children}
    </div>
  );
}

const navBtnStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.12)',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  padding: '6px 12px',
  fontSize: 13,
  cursor: 'pointer',
  width: 'auto',
};
