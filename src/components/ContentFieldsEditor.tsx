'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import ImageUploader from './ImageUploader';
import styles from './ContentFieldsEditor.module.css';

export interface EditableField { path: string; label: string; value: string; multiline?: boolean; }
export interface EditablePhotos { path: string; values: string[]; }

export default function ContentFieldsEditor({ fields, photos, startEditing = false, topEditButton = false }: { fields: EditableField[]; photos?: EditablePhotos; startEditing?: boolean; topEditButton?: boolean }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [editing, setEditing] = useState(startEditing);
  const [drafts, setDrafts] = useState(fields.map(({ value }) => value));
  const [status, setStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [photoDrafts, setPhotoDrafts] = useState(photos?.values ?? []);
  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => setAuthorized(Boolean(data.user)));
  }, []);
  if (!authorized) return null;
  const cancel = () => { setDrafts(fields.map(({ value }) => value)); setPhotoDrafts(photos?.values ?? []); setEditing(false); setStatus(''); };
  const save = async () => {
    setStatus('Saving…');
    try {
      for (const [index, field] of fields.entries()) {
        if (drafts[index] === field.value) continue;
        const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: field.path, value: drafts[index] }) });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save changes.');
      }
      if (photos && JSON.stringify(photoDrafts) !== JSON.stringify(photos.values)) {
        const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: photos.path, value: photoDrafts }) });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save photos.');
      }
      setEditing(false);
      setStatus('Saved');
      router.refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save changes.'); }
  };
  return <section className={`${styles.group} ${topEditButton ? styles.topEditButton : ''}`}>
    {!editing && photos && photos.values.length > 0 && <div className={styles.photoPreview}>{photos.values.filter(Boolean).map((photo, index) => <div key={`${index}-${photo}`}><Image src={photo} alt={`Project image ${index + 1}`} fill sizes="(max-width: 700px) 100vw, 45vw" /></div>)}</div>}
    {editing ? fields.map((field, index) => {
      const Tag = field.multiline ? 'textarea' : 'input';
      return <label className={styles.field} key={field.path}><span>{field.label}</span><Tag value={drafts[index]} onChange={(event) => setDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></label>;
    }) : <button className={styles.edit} type="button" onClick={() => { setDrafts(fields.map(({ value }) => value)); setPhotoDrafts(photos?.values ?? []); setEditing(true); }}>Edit</button>}
    {editing && photos && <fieldset className={styles.photoFields}><legend>Project photos</legend><ImageUploader onBusy={setUploading} onUploaded={urls => setPhotoDrafts(current => [...current.filter(Boolean), ...urls])} />{photoDrafts.map((photo, index) => <div key={index}><input aria-label={`Photo ${index + 1} URL`} value={photo} onChange={(event) => setPhotoDrafts((current) => current.map((item, photoIndex) => photoIndex === index ? event.target.value : item))} /><button type="button" onClick={() => setPhotoDrafts((current) => current.filter((_, photoIndex) => photoIndex !== index))}>Remove</button></div>)}</fieldset>}
    {editing && <div className={styles.actions}><button className={styles.edit} type="button" disabled={uploading || status === 'Saving…'} onClick={save}>Save changes</button><button type="button" disabled={uploading || status === 'Saving…'} onClick={cancel}>Cancel</button></div>}
    {status && <p role="status">{status}</p>}
  </section>;
}
