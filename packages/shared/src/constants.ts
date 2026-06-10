/** Constantes partagees (theme, limites, types de fichiers). */

/** Palette du design system — mode sombre par defaut. */
export const COLORS = {
  /** Fond principal. */
  surface: '#121212',
  /** Fond des cartes / surfaces elevees. */
  card: '#1E1E1E',
  /** Bordure subtile. */
  border: '#2A2A2A',
  /** Texte principal. */
  textPrimary: '#E0E0E0',
  /** Texte secondaire. */
  textSecondary: '#A0A0A0',
  /** Accent primaire. */
  primary: '#BB86FC',
  /** Accent secondaire. */
  secondary: '#03DAC6',
  /** Erreur. */
  error: '#CF6679',
  /** Texte sur surface accent. */
  onAccent: '#000000',
} as const;

export const FONT_FAMILY = 'Inter, Roboto, system-ui, -apple-system, sans-serif';

/** Types MIME d'images acceptes a l'import. */
export const ACCEPTED_IMAGE_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;

/** Extensions d'images acceptees (minuscules, avec le point). */
export const ACCEPTED_IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif'] as const;

/** Types d'archives acceptes. */
export const ACCEPTED_ARCHIVE_EXT = ['.zip', '.cbz'] as const;

/** Taille maximale d'une archive uploadee (octets) — 500 Mo. */
export const MAX_ARCHIVE_SIZE_BYTES = 500 * 1024 * 1024;

/** Taille maximale d'une image individuelle (octets) — 50 Mo. */
export const MAX_IMAGE_SIZE_BYTES = 50 * 1024 * 1024;

/** Nombre de pages prechargees en avant pendant la lecture. */
export const READER_PRELOAD_AHEAD = 5;

/** Intervalle (ms) de sauvegarde automatique de la position de lecture. */
export const READING_POSITION_SAVE_INTERVAL_MS = 1500;

/** Seuil (octets) sous lequel on alerte sur l'espace disque faible — 200 Mo. */
export const LOW_STORAGE_WARNING_BYTES = 200 * 1024 * 1024;

/** Cout de hachage bcrypt pour les mots de passe. */
export const BCRYPT_COST = 12;

/** Duree de vie du token d'acces JWT. */
export const ACCESS_TOKEN_TTL = '15m';

/** Duree de vie du refresh token. */
export const REFRESH_TOKEN_TTL = '30d';
