import JSZip from 'jszip';
import {
  generateId,
  getExtension,
  isImageFile,
  naturalCompare,
  SeriesStatus,
  type LocalChapter,
  type LocalPage,
  type LocalSeries,
} from '@webtoon/shared';

export interface ImportMeta {
  title: string;
  author?: string;
  genre?: string;
  description?: string;
}

export interface ImportResult {
  series: LocalSeries;
  chapters: LocalChapter[];
  pages: LocalPage[];
}

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function mimeFor(fileName: string): string {
  return MIME_BY_EXT[getExtension(fileName)] ?? 'application/octet-stream';
}

/** Renvoie le dossier parent d'un chemin (ou '' si racine). */
function dirName(path: string): string {
  const idx = path.lastIndexOf('/');
  return idx < 0 ? '' : path.slice(0, idx);
}

function baseName(path: string): string {
  const idx = path.lastIndexOf('/');
  return idx < 0 ? path : path.slice(idx + 1);
}

interface RawPage {
  fileName: string;
  blob: Blob;
}

/** Construit la structure serie/chapitres/pages a partir de pages regroupees par chapitre. */
function buildResult(
  meta: ImportMeta,
  groups: { label: string; pages: RawPage[] }[],
): ImportResult {
  const now = new Date().toISOString();
  const seriesId = generateId();

  const chapters: LocalChapter[] = [];
  const pages: LocalPage[] = [];
  let coverPageId: string | null = null;

  groups.forEach((group, gi) => {
    if (group.pages.length === 0) return;
    const chapterId = generateId();
    const sorted = [...group.pages].sort((a, b) => naturalCompare(a.fileName, b.fileName));

    sorted.forEach((raw, pi) => {
      const pageId = generateId();
      if (coverPageId === null) coverPageId = pageId;
      pages.push({
        id: pageId,
        chapterId,
        pageNumber: pi + 1,
        fileName: raw.fileName,
        blob: raw.blob,
        mimeType: mimeFor(raw.fileName),
      });
    });

    chapters.push({
      id: chapterId,
      seriesId,
      number: gi + 1,
      title: group.label || `Chapitre ${gi + 1}`,
      pageCount: sorted.length,
      readProgress: 0,
      createdAt: now,
      updatedAt: now,
    });
  });

  const series: LocalSeries = {
    id: seriesId,
    title: meta.title.trim() || 'Sans titre',
    description: meta.description?.trim() || null,
    author: meta.author?.trim() || null,
    genre: meta.genre?.trim() || null,
    coverPageId,
    status: SeriesStatus.ONGOING,
    isLocal: true,
    createdAt: now,
    updatedAt: now,
    lastReadAt: null,
  };

  return { series, chapters, pages };
}

/**
 * Importe une archive ZIP/CBZ : extrait les images, regroupe par dossier
 * (un dossier de premier niveau = un chapitre), trie les pages.
 */
export async function importFromArchive(file: File, meta: ImportMeta): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(file);

  const imageEntries = Object.values(zip.files).filter(
    (entry) => !entry.dir && isImageFile(entry.name) && !baseName(entry.name).startsWith('.'),
  );

  if (imageEntries.length === 0) {
    throw new Error("Aucune image valide trouvee dans l'archive.");
  }

  // Regrouper par dossier de premier niveau.
  const byTopFolder = new Map<string, RawPage[]>();
  for (const entry of imageEntries) {
    const dir = dirName(entry.name);
    const topFolder = dir.split('/')[0] ?? '';
    const blob = await entry.async('blob');
    const list = byTopFolder.get(topFolder) ?? [];
    list.push({ fileName: entry.name, blob });
    byTopFolder.set(topFolder, list);
  }

  const folderLabels = [...byTopFolder.keys()].sort(naturalCompare);
  const groups = folderLabels.map((label) => ({
    label: label || meta.title,
    pages: byTopFolder.get(label) ?? [],
  }));

  return buildResult(meta, groups);
}

/** Importe une liste d'images en vrac : un seul chapitre. */
export async function importFromImages(files: File[], meta: ImportMeta): Promise<ImportResult> {
  const images = files.filter((f) => isImageFile(f.name));
  if (images.length === 0) {
    throw new Error('Aucune image valide selectionnee.');
  }
  const pages: RawPage[] = images.map((f) => ({ fileName: f.name, blob: f }));
  return buildResult(meta, [{ label: meta.title, pages }]);
}
