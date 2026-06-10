import { ACCEPTED_ARCHIVE_EXT, ACCEPTED_IMAGE_EXT, ACCEPTED_IMAGE_MIME } from './constants.js';

/** Renvoie l'extension d'un nom de fichier en minuscules, point inclus (ou ''). */
export function getExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx < 0) return '';
  return fileName.slice(idx).toLowerCase();
}

/** Vrai si le nom de fichier correspond a une image acceptee. */
export function isImageFile(fileName: string): boolean {
  return (ACCEPTED_IMAGE_EXT as readonly string[]).includes(getExtension(fileName));
}

/** Vrai si le type MIME est une image acceptee. */
export function isAcceptedImageMime(mime: string): boolean {
  return (ACCEPTED_IMAGE_MIME as readonly string[]).includes(mime);
}

/** Vrai si le nom de fichier correspond a une archive acceptee. */
export function isArchiveFile(fileName: string): boolean {
  return (ACCEPTED_ARCHIVE_EXT as readonly string[]).includes(getExtension(fileName));
}

/**
 * Comparateur "naturel" : trie les chaines contenant des nombres dans l'ordre
 * humain (page2 < page10). Insensible a la casse.
 */
export function naturalCompare(a: string, b: string): number {
  const re = /(\d+)|(\D+)/g;
  const ax = a.toLowerCase().match(re) ?? [];
  const bx = b.toLowerCase().match(re) ?? [];
  const len = Math.min(ax.length, bx.length);
  for (let i = 0; i < len; i++) {
    const an = ax[i]!;
    const bn = bx[i]!;
    const aNum = Number(an);
    const bNum = Number(bn);
    const bothNum = !Number.isNaN(aNum) && !Number.isNaN(bNum);
    if (bothNum) {
      if (aNum !== bNum) return aNum - bNum;
    } else if (an !== bn) {
      return an < bn ? -1 : 1;
    }
  }
  return ax.length - bx.length;
}

/**
 * Trie une liste de noms de fichiers dans l'ordre de lecture
 * (numerique si possible, sinon alphabetique). Renvoie un nouveau tableau.
 */
export function sortPageFileNames(fileNames: string[]): string[] {
  return [...fileNames].sort(naturalCompare);
}

/** Formate une taille en octets de maniere lisible (Ko, Mo, Go). */
export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 o';
  const units = ['o', 'Ko', 'Mo', 'Go', 'To'];
  const k = 1024;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : decimals)} ${units[i]}`;
}

/**
 * Nettoie une chaine saisie par l'utilisateur pour prevenir le XSS basique.
 * Supprime les balises et reduit les espaces. (La sanitisation complete cote
 * rendu reste a la charge du framework.)
 */
export function sanitizeText(input: string): string {
  return (
    input
      .replace(/<[^>]*>/g, '')
      // eslint-disable-next-line no-control-regex -- suppression volontaire des caracteres de controle
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim()
  );
}

/** Calcule le pourcentage de progression de lecture (0-100). */
export function readProgressPercent(readProgress: number, pageCount: number): number {
  if (pageCount <= 0) return 0;
  const pct = Math.round((readProgress / pageCount) * 100);
  return Math.max(0, Math.min(100, pct));
}

/** Genere un identifiant unique (UUID v4 si dispo, sinon repli). */
export function generateId(): string {
  const g = globalThis as { crypto?: { randomUUID?: () => string } };
  if (g.crypto?.randomUUID) return g.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Strategie de resolution de conflit "Last Write Wins". */
export function lastWriteWins<T extends { updatedAt: string }>(local: T, remote: T): T {
  return new Date(local.updatedAt).getTime() >= new Date(remote.updatedAt).getTime()
    ? local
    : remote;
}
