import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  getExtension,
  isImageFile,
  lastWriteWins,
  naturalCompare,
  readProgressPercent,
  sanitizeText,
  sortPageFileNames,
} from './utils.js';

describe('getExtension', () => {
  it('extrait l extension en minuscules', () => {
    expect(getExtension('Page01.PNG')).toBe('.png');
    expect(getExtension('archive.cbz')).toBe('.cbz');
    expect(getExtension('noext')).toBe('');
  });
});

describe('isImageFile', () => {
  it('reconnait les images', () => {
    expect(isImageFile('a.jpg')).toBe(true);
    expect(isImageFile('a.webp')).toBe(true);
    expect(isImageFile('a.txt')).toBe(false);
  });
});

describe('naturalCompare / sortPageFileNames', () => {
  it('trie les pages dans l ordre humain', () => {
    const input = ['page10.jpg', 'page2.jpg', 'page1.jpg', 'page20.jpg'];
    expect(sortPageFileNames(input)).toEqual([
      'page1.jpg',
      'page2.jpg',
      'page10.jpg',
      'page20.jpg',
    ]);
  });

  it('gere les prefixes a zeros', () => {
    expect(naturalCompare('001.png', '010.png')).toBeLessThan(0);
  });
});

describe('formatBytes', () => {
  it('formate correctement', () => {
    expect(formatBytes(0)).toBe('0 o');
    expect(formatBytes(1024)).toBe('1.0 Ko');
    expect(formatBytes(1024 * 1024)).toBe('1.0 Mo');
  });
});

describe('sanitizeText', () => {
  it('supprime les balises', () => {
    expect(sanitizeText('<script>alert(1)</script>Titre')).toBe('alert(1)Titre');
    expect(sanitizeText('  hello  ')).toBe('hello');
  });
});

describe('readProgressPercent', () => {
  it('calcule le pourcentage borne', () => {
    expect(readProgressPercent(5, 10)).toBe(50);
    expect(readProgressPercent(0, 0)).toBe(0);
    expect(readProgressPercent(20, 10)).toBe(100);
  });
});

describe('lastWriteWins', () => {
  it('garde la version la plus recente', () => {
    const a = { updatedAt: '2024-01-02T00:00:00.000Z', v: 'a' };
    const b = { updatedAt: '2024-01-01T00:00:00.000Z', v: 'b' };
    expect(lastWriteWins(a, b).v).toBe('a');
    expect(lastWriteWins(b, a).v).toBe('a');
  });
});
