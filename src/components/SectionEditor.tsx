'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import ImageUploader from './ImageUploader';
import NewTeamMembers, { type NewTeamMember } from './NewTeamMembers';
import { useCMS } from './CMSProvider';
import { withBasePath } from '@/lib/basePath';
import styles from './SectionEditor.module.css';

export type SectionField = {
  path: string;
  label: string;
  value: string | boolean;
  type?: 'multiline' | 'image' | 'boolean';
};

type SectionEditorProps = {
  id: string;
  fields: SectionField[];
  photos?: { path: string; values: string[] };
  children?: ReactNode;
  startEditing?: boolean;
  className?: string;
  allowTeamMembers?: boolean;
  inlineControl?: boolean;
  closeHref?: string;
  floatingEdit?: boolean;
  floatingActions?: boolean;
  draftProject?: { slug: string; discardOnCancel: boolean };
  projectSelection?: { path: string; values: string[]; options: Array<{ slug: string; title: string }> };
};

const SectionControlContext = createContext<{ begin: () => void; disabled: boolean } | null>(null);

export function SectionEditControl() {
  const control = useContext(SectionControlContext);
  if (!control) return null;
  return <div className={`${styles.controls} ${styles.inlineControl}`}>
    <button type="button" disabled={control.disabled} onClick={control.begin}>Edit</button>
  </div>;
}

export default function SectionEditor({ id, fields, photos, children, startEditing = false, className, allowTeamMembers = false, inlineControl = false, projectSelection, closeHref, floatingEdit = false, floatingActions = false, draftProject }: SectionEditorProps) {
  const router = useRouter();
  const { authorized, editingId, beginEditing, endEditing } = useCMS();
  const sectionId = `section:${id}`;
  const editing = editingId === sectionId;
  const [values, setValues] = useState<Record<string, string | boolean>>(() => Object.fromEntries(fields.map(field => [field.path, field.value])));
  const [photoDrafts, setPhotoDrafts] = useState<string[]>(() => photos?.values ?? []);
  const [newMembers, setNewMembers] = useState<NewTeamMember[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<string[]>(() => projectSelection?.values ?? []);
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState<Record<string, boolean>>({});
  const uploading = Object.values(uploads).some(Boolean);
  const setUploadBusy = (path: string, busy: boolean) => setUploads(current => ({ ...current, [path]: busy }));
  const [error, setError] = useState('');

  // New projects open in the same section editor on arrival.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!authorized || !startEditing || autoStarted.current || editingId || !beginEditing(sectionId)) return;
    autoStarted.current = true;
    if (closeHref) router.replace(closeHref, { scroll: false });
  }, [authorized, startEditing, editingId, beginEditing, sectionId, closeHref, router]);

  function begin() {
    if (!beginEditing(sectionId)) return;
    setValues(Object.fromEntries(fields.map(field => [field.path, field.value])));
    setPhotoDrafts(photos?.values ?? []);
    setNewMembers([]);
    setSelectedProjects(projectSelection?.values ?? []);
    setError('');
  }

  async function cancel() {
    if (draftProject?.discardOnCancel) {
      if (!window.confirm('Cancelar a criação e apagar este novo projeto?')) return;
      setBusy(true);
      setError('');
      try {
        const response = await fetch('/api/projects', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: draftProject.slug, draftOnly: true }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not discard project.');
        endEditing(sectionId);
        router.replace('/projects');
        router.refresh();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not discard project.');
      } finally {
        setBusy(false);
      }
      return;
    }
    endEditing(sectionId);
    setError('');
    if (closeHref) router.replace(closeHref, { scroll: false });
  }

  async function save() {
    setBusy(true);
    setError('');
    try {
      if (newMembers.some(member => !member.name.trim() || !member.photo)) {
        throw new Error('Each new team member needs a name and a photo.');
      }
      const updates: Array<{ path: string; value: unknown }> = fields
        .filter(field => values[field.path] !== undefined && values[field.path] !== field.value)
        .map(field => ({ path: field.path, value: values[field.path] }));
      if (photos && JSON.stringify(photoDrafts) !== JSON.stringify(photos.values)) {
        updates.push({ path: photos.path, value: photoDrafts });
      }
      if (projectSelection && JSON.stringify(selectedProjects) !== JSON.stringify(projectSelection.values)) {
        updates.push({ path: projectSelection.path, value: selectedProjects });
      }
      if (updates.length || newMembers.length || draftProject) {
        const response = await fetch('/api/save-content', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates, newTeamMembers: newMembers, finalizeProjectSlug: draftProject?.slug }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save changes.');
      }
      endEditing(sectionId);
      if (draftProject?.discardOnCancel) router.replace(`/projects/${encodeURIComponent(draftProject.slug)}`, { scroll: false });
      else if (closeHref) router.replace(closeHref, { scroll: false });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  }

  if (!authorized) return <>{children}</>;

  return <div className={`${styles.section} ${className ?? ''}`}>
    {editing ? <div className={styles.editor}>
      {fields.map(field => {
        const value = values[field.path] ?? field.value;
        const update = (next: string | boolean) => setValues(current => ({ ...current, [field.path]: next }));
        return <div key={field.path} className={styles.field}>
          {field.type === 'image' ? <>
            <span>{field.label}</span>
            {typeof value === 'string' && value && <div className={styles.preview}><Image src={withBasePath(value)} alt={field.label} fill sizes="320px" /></div>}
            <ImageUploader multiple={false} onBusy={busy => setUploadBusy(field.path, busy)} onUploaded={urls => { if (urls[0]) update(urls[0]); }} />
          </> : <label>
            <span>{field.label}</span>
            {field.type === 'boolean' ? <input type="checkbox" checked={Boolean(value)} onChange={event => update(event.target.checked)} />
              : field.type === 'multiline' ? <textarea value={String(value)} onChange={event => update(event.target.value)} />
              : <input value={String(value)} onChange={event => update(event.target.value)} />}
          </label>}
        </div>;
      })}
      {photos && <fieldset className={styles.photos}>
        <legend>Project photos</legend>
        <ImageUploader onBusy={busy => setUploadBusy(photos.path, busy)} onUploaded={urls => setPhotoDrafts(current => [...current, ...urls])} />
        {photoDrafts.map((photo, index) => <div key={`${index}-${photo}`}>
          <div className={styles.preview}><Image src={withBasePath(photo)} alt={`Photo ${index + 1}`} fill sizes="320px" /></div>
          <div className={styles.actions}>
            <span>{index === 0 ? 'Cover' : `Photo ${index + 1}`}</span>
            <button type="button" disabled={index === 0 || uploading} onClick={() => setPhotoDrafts(current => {
              const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next;
            })}>↑</button>
            <button type="button" disabled={index === photoDrafts.length - 1 || uploading} onClick={() => setPhotoDrafts(current => {
              const next = [...current]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; return next;
            })}>↓</button>
            <button type="button" disabled={index === 0 || uploading} onClick={() => setPhotoDrafts(current => [current[index], ...current.filter((_, i) => i !== index)])}>Set as cover</button>
            <button type="button" disabled={photoDrafts.length <= 1 || uploading} onClick={() => setPhotoDrafts(current => current.filter((_, i) => i !== index))}>Remove</button>
          </div>
        </div>)}
      </fieldset>}
      {allowTeamMembers && <NewTeamMembers members={newMembers} onChange={setNewMembers} uploading={uploading}
        onBusy={(index, busy) => setUploadBusy(`new-team-${index}`, busy)} />}
      {projectSelection && <fieldset className={styles.photos}>
        <legend>Projetos selecionados</legend>
        {projectSelection.options.map(project => <label key={project.slug}>
          <input type="checkbox" checked={selectedProjects.includes(project.slug)} onChange={event => {
            setSelectedProjects(current => event.target.checked
              ? [...current, project.slug]
              : current.filter(slug => slug !== project.slug));
          }} /> {project.title}
        </label>)}
      </fieldset>}
      <div className={`${styles.actions} ${floatingActions ? styles.floatingActions : ''}`}>
        <button type="button" disabled={busy || uploading} onClick={() => void save()}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" disabled={busy || uploading} onClick={() => void cancel()}>Cancel</button>
        {floatingActions && error && <p className={styles.floatingError} role="alert">{error}</p>}
      </div>
      {!floatingActions && error && <p role="alert">{error}</p>}
    </div> : <>
      {!inlineControl && <div className={`${styles.controls} ${floatingEdit ? styles.floatingEdit : ''}`}><button type="button" disabled={Boolean(editingId)} onClick={begin}>Edit</button></div>}
      <SectionControlContext.Provider value={{ begin, disabled: Boolean(editingId) }}>{children}</SectionControlContext.Provider>
    </>}
  </div>;
}
