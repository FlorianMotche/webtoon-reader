'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Spinner } from '@webtoon/ui';
import { formatBytes, isArchiveFile, isImageFile, MAX_ARCHIVE_SIZE_BYTES } from '@webtoon/shared';
import { importFromArchive, importFromImages, type ImportMeta } from '../../lib/import';
import { saveImportedSeries } from '../../lib/db';

export default function ImportPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<ImportMeta>({
    title: '',
    author: '',
    genre: '',
    description: '',
  });

  const onPick = useCallback(
    (picked: FileList | null) => {
      if (!picked) return;
      const arr = Array.from(picked).filter((f) => isArchiveFile(f.name) || isImageFile(f.name));
      setError(null);
      const tooBig = arr.find((f) => isArchiveFile(f.name) && f.size > MAX_ARCHIVE_SIZE_BYTES);
      if (tooBig) {
        setError(`L'archive "${tooBig.name}" depasse la taille maximale (500 Mo).`);
        return;
      }
      setFiles(arr);
      // Pre-remplir le titre avec le nom du premier fichier (sans extension).
      if (arr.length > 0 && !meta.title) {
        const name = arr[0].name.replace(/\.[^.]+$/, '');
        setMeta((m) => ({ ...m, title: name }));
      }
    },
    [meta.title],
  );

  async function handleImport() {
    if (files.length === 0) {
      setError('Selectionnez au moins un fichier.');
      return;
    }
    if (!meta.title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const archive = files.find((f) => isArchiveFile(f.name));
      const result = archive
        ? await importFromArchive(archive, meta)
        : await importFromImages(files, meta);

      if (result.pages.length === 0) {
        throw new Error('Aucune page exploitable trouvee.');
      }
      await saveImportedSeries(result.series, result.chapters, result.pages);
      router.push(`/series/${result.series.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Echec de l'import.");
      setBusy(false);
    }
  }

  const totalSize = files.reduce((s, f) => s + f.size, 0);

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, marginTop: 0 }}>Importer du contenu</h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: -8 }}>
        Archive <strong>ZIP / CBZ</strong> (chaque dossier = un chapitre) ou images en vrac.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          onPick(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragOver ? 'var(--primary)' : 'var(--border)'}`,
          background: dragOver ? 'rgba(187,134,252,0.06)' : 'var(--card)',
          borderRadius: 12,
          padding: '36px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'border-color 120ms ease, background 120ms ease',
        }}
      >
        <div style={{ fontSize: 36, marginBottom: 8 }}>⬆️</div>
        <div style={{ fontWeight: 600 }}>Glissez-deposez vos fichiers ici</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
          ou cliquez pour parcourir
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".zip,.cbz,image/png,image/jpeg,image/webp,image/gif"
          multiple
          hidden
          onChange={(e) => onPick(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div
          style={{
            marginTop: 12,
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: 12,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span>
              {files.length} fichier(s) — {formatBytes(totalSize)}
            </span>
            <button
              onClick={() => setFiles([])}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                cursor: 'pointer',
                width: 'auto',
              }}
            >
              Effacer
            </button>
          </div>
          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              color: 'var(--text-secondary)',
              maxHeight: 120,
              overflow: 'auto',
            }}
          >
            {files.slice(0, 8).map((f) => (
              <li key={f.name}>
                {f.name} <span style={{ opacity: 0.7 }}>({formatBytes(f.size)})</span>
              </li>
            ))}
            {files.length > 8 && <li>… et {files.length - 8} autre(s)</li>}
          </ul>
        </div>
      )}

      <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
        <Field label="Titre *">
          <input
            value={meta.title}
            onChange={(e) => setMeta({ ...meta, title: e.target.value })}
            placeholder="Nom de la serie"
          />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Auteur">
            <input
              value={meta.author}
              onChange={(e) => setMeta({ ...meta, author: e.target.value })}
              placeholder="Auteur"
            />
          </Field>
          <Field label="Genre">
            <input
              value={meta.genre}
              onChange={(e) => setMeta({ ...meta, genre: e.target.value })}
              placeholder="Action, Romance..."
            />
          </Field>
        </div>
        <Field label="Description">
          <textarea
            value={meta.description}
            onChange={(e) => setMeta({ ...meta, description: e.target.value })}
            rows={3}
            placeholder="Synopsis (optionnel)"
          />
        </Field>
      </div>

      {error && <div style={{ color: 'var(--error)', marginTop: 12, fontSize: 14 }}>{error}</div>}

      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <Button variant="primary" size="lg" onClick={handleImport} disabled={busy}>
          {busy ? 'Import en cours...' : 'Importer'}
        </Button>
        {busy && <Spinner size={20} />}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block' }}>
      <span
        style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}
