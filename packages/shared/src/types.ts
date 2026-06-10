/**
 * Domaine partage entre web, mobile et API.
 * Ces types refletent le schema Prisma (apps/api/prisma/schema.prisma).
 */

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  CREATOR = 'CREATOR',
}

export enum SeriesStatus {
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  HIATUS = 'HIATUS',
}

export enum SyncAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

/** Mode d'affichage du lecteur. */
export enum ReaderMode {
  /** Defilement vertical continu (Webtoon). */
  SCROLL = 'SCROLL',
  /** Une page a la fois (Manga / BD). */
  PAGED = 'PAGED',
}

export interface User {
  id: string;
  email: string | null;
  username: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Library {
  id: string;
  userId: string | null;
  name: string;
  isPublic: boolean;
  coverImageURL: string | null;
}

export interface Series {
  id: string;
  libraryId: string | null;
  title: string;
  description: string | null;
  author: string | null;
  genre: string | null;
  coverImageURL: string | null;
  status: SeriesStatus;
  externalUrl: string | null;
  isLocal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  seriesId: string;
  number: number;
  title: string | null;
  pageCount: number;
  localFilePath: string | null;
  cloudFileKey: string | null;
  /** Nombre de pages lues (progression). */
  readProgress: number;
  createdAt: string;
  updatedAt: string;
}

export interface Page {
  id: string;
  chapterId: string;
  pageNumber: number;
  localFilePath: string | null;
  cloudFileKey: string | null;
}

export interface SyncLog {
  id: string;
  userId: string | null;
  entityId: string;
  action: SyncAction;
  timestamp: string;
  conflictData: Record<string, unknown> | null;
}

/* ------------------------------------------------------------------ */
/* Modeles cote client (lecture locale, stockes dans IndexedDB)        */
/* ------------------------------------------------------------------ */

/** Une page locale dont l'image est conservee sous forme de Blob. */
export interface LocalPage {
  id: string;
  chapterId: string;
  pageNumber: number;
  /** Nom de fichier d'origine (utilise pour le tri). */
  fileName: string;
  /** Donnees binaires de l'image. */
  blob: Blob;
  /** Type MIME (image/png, image/jpeg, image/webp...). */
  mimeType: string;
}

export interface LocalChapter {
  id: string;
  seriesId: string;
  number: number;
  title: string | null;
  pageCount: number;
  readProgress: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocalSeries {
  id: string;
  title: string;
  description: string | null;
  author: string | null;
  genre: string | null;
  /** Cle de la page utilisee comme couverture. */
  coverPageId: string | null;
  status: SeriesStatus;
  isLocal: true;
  createdAt: string;
  updatedAt: string;
  /** Date de derniere lecture (ISO) ou null si jamais lue. */
  lastReadAt: string | null;
}

/** Position de lecture persistee localement. */
export interface ReadingPosition {
  chapterId: string;
  pageNumber: number;
  updatedAt: string;
}

/* ------------------------------------------------------------------ */
/* DTOs API                                                            */
/* ------------------------------------------------------------------ */

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SyncPushItem {
  entityId: string;
  action: SyncAction;
  payload: Record<string, unknown>;
  updatedAt: string;
}

export interface SyncResult {
  applied: string[];
  conflicts: SyncLog[];
}
