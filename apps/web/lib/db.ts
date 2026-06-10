import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { LocalChapter, LocalPage, LocalSeries, ReadingPosition } from '@webtoon/shared';

const DB_NAME = 'webtoon-reader';
const DB_VERSION = 1;

interface WebtoonDB extends DBSchema {
  series: {
    key: string;
    value: LocalSeries;
  };
  chapters: {
    key: string;
    value: LocalChapter;
    indexes: { 'by-series': string };
  };
  pages: {
    key: string;
    value: LocalPage;
    indexes: { 'by-chapter': string };
  };
  positions: {
    key: string;
    value: ReadingPosition;
  };
}

let dbPromise: Promise<IDBPDatabase<WebtoonDB>> | null = null;

function getDB(): Promise<IDBPDatabase<WebtoonDB>> {
  if (typeof window === 'undefined') {
    throw new Error('IndexedDB est uniquement disponible cote navigateur.');
  }
  if (!dbPromise) {
    dbPromise = openDB<WebtoonDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('series')) {
          db.createObjectStore('series', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('chapters')) {
          const store = db.createObjectStore('chapters', { keyPath: 'id' });
          store.createIndex('by-series', 'seriesId');
        }
        if (!db.objectStoreNames.contains('pages')) {
          const store = db.createObjectStore('pages', { keyPath: 'id' });
          store.createIndex('by-chapter', 'chapterId');
        }
        if (!db.objectStoreNames.contains('positions')) {
          db.createObjectStore('positions', { keyPath: 'chapterId' });
        }
      },
    });
  }
  return dbPromise;
}

/* ----------------------------- Series ----------------------------- */

export async function getAllSeries(): Promise<LocalSeries[]> {
  const db = await getDB();
  return db.getAll('series');
}

export async function getSeries(id: string): Promise<LocalSeries | undefined> {
  const db = await getDB();
  return db.get('series', id);
}

export async function putSeries(series: LocalSeries): Promise<void> {
  const db = await getDB();
  await db.put('series', series);
}

export async function deleteSeries(id: string): Promise<void> {
  const db = await getDB();
  const chapters = await getChaptersBySeries(id);
  const tx = db.transaction(['series', 'chapters', 'pages', 'positions'], 'readwrite');
  for (const chapter of chapters) {
    const pages = await tx.objectStore('pages').index('by-chapter').getAllKeys(chapter.id);
    for (const pageKey of pages) {
      await tx.objectStore('pages').delete(pageKey);
    }
    await tx.objectStore('positions').delete(chapter.id);
    await tx.objectStore('chapters').delete(chapter.id);
  }
  await tx.objectStore('series').delete(id);
  await tx.done;
}

/* ----------------------------- Chapters --------------------------- */

export async function getChaptersBySeries(seriesId: string): Promise<LocalChapter[]> {
  const db = await getDB();
  const chapters = await db.getAllFromIndex('chapters', 'by-series', seriesId);
  return chapters.sort((a, b) => a.number - b.number);
}

export async function getChapter(id: string): Promise<LocalChapter | undefined> {
  const db = await getDB();
  return db.get('chapters', id);
}

export async function putChapter(chapter: LocalChapter): Promise<void> {
  const db = await getDB();
  await db.put('chapters', chapter);
}

/* ----------------------------- Pages ------------------------------ */

export async function getPagesByChapter(chapterId: string): Promise<LocalPage[]> {
  const db = await getDB();
  const pages = await db.getAllFromIndex('pages', 'by-chapter', chapterId);
  return pages.sort((a, b) => a.pageNumber - b.pageNumber);
}

export async function putPages(pages: LocalPage[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('pages', 'readwrite');
  for (const page of pages) {
    await tx.store.put(page);
  }
  await tx.done;
}

export async function getPage(id: string): Promise<LocalPage | undefined> {
  const db = await getDB();
  return db.get('pages', id);
}

/* --------------------------- Positions ---------------------------- */

export async function getPosition(chapterId: string): Promise<ReadingPosition | undefined> {
  const db = await getDB();
  return db.get('positions', chapterId);
}

export async function putPosition(position: ReadingPosition): Promise<void> {
  const db = await getDB();
  await db.put('positions', position);
}

/* --------------------------- Import bulk -------------------------- */

/** Ecrit serie + chapitres + pages dans une seule transaction atomique. */
export async function saveImportedSeries(
  series: LocalSeries,
  chapters: LocalChapter[],
  pages: LocalPage[],
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['series', 'chapters', 'pages'], 'readwrite');
  await tx.objectStore('series').put(series);
  for (const chapter of chapters) {
    await tx.objectStore('chapters').put(chapter);
  }
  for (const page of pages) {
    await tx.objectStore('pages').put(page);
  }
  await tx.done;
}
