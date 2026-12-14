'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import ImageUploader from './ImageUploader';
import styles from './ContentFieldsEditor.module.css';
import { useCMS } from './CMSProvider';

export interface EditableField { path: string; label: string; value: string; multiline?: boolean; }
export interface EditablePhotos { path: string; values: string[]; }

export default function ContentFieldsEditor({ fields, photos, startEditing = false, topEditButton = false }: { fields: EditableField[]; photos?: EditablePhotos; startEditing?: boolean; topEditButton?: boolean }) {
  const router = useRouter();
  const { authorized, editingId, beginEditing, endEditing } = useCMS();
  const id = `group:${fields.map(field => field.path).join('|')}:${photos?.path ?? ''}`;
  const editing = editingId === id;
  const [drafts, setDrafts] = useState(fields.map(({ value }) => value));
  const [status, setStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [photoDrafts, setPhotoDrafts] = useState(photos?.values ?? []);
  useEffect(() => {
    if (authorized && startEditing && !editingId) beginEditing(id);
  }, [authorized, beginEditing, editingId, id, startEditing]);
  if (!authorized && !photos) return null;
  const cancel = () => { setDrafts(fields.map(({ value }) => value)); setPhotoDrafts(photos?.values ?? []); endEditing(id); setStatus(''); };
  const save = async () => {
    setStatus('Saving…');
    try {
      const updates: Array<{ path: string; value: unknown }> = fields.flatMap((field, index) => drafts[index] === field.value ? [] : [{ path: field.path, value: drafts[index] }]);
      if (photos && JSON.stringify(photoDrafts) !== JSON.stringify(photos.values)) updates.push({ path: photos.path, value: photoDrafts });
      if (updates.length) {
        const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ updates }) });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save changes.');
      }
      endEditing(id);
      setStatus('Saved');
      router.refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save changes.'); }
  };
  return <section className={`${styles.group} ${topEditButton ? styles.topEditButton : ''}`}>
    {(!editing || !authorized) && photos && photos.values.length > 0 && <div className={styles.photoPreview}>{photos.values.filter(Boolean).map((photo, index) => <div key={`${index}-${photo}`}><Image src={photo} alt={`Project image ${index + 1}`} fill sizes="(max-width: 700px) 100vw, 45vw" /></div>)}</div>}
    {authorized && (editing ? fields.map((field, index) => {
      const Tag = field.multiline ? 'textarea' : 'input';
      return <label className={styles.field} key={field.path}><span>{field.label}</span><Tag value={drafts[index]} onChange={(event) => setDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></label>;
    }) : <button className={styles.edit} type="button" onClick={() => { if (!beginEditing(id)) return; setDrafts(fields.map(({ value }) => value)); setPhotoDrafts(photos?.values ?? []); }} >Edit</button>)}
    {authorized && editing && photos && <fieldset className={styles.photoFields}><legend>Project photos</legend><ImageUploader onBusy={setUploading} onUploaded={urls => setPhotoDrafts(current => [...current.filter(Boolean), ...urls])} />{photoDrafts.filter(Boolean).map((photo, index) => <div key={photo + index} style={{display:'grid', gap:'.5rem'}}><div style={{position:'relative',height:'12rem'}}><Image src={photo} alt={`Photo ${index+1}`} fill sizes="300px" style={{objectFit:'cover'}} /></div><div><span>{index === 0 ? 'Cover' : `Photo ${index+1}`}</span><button type="button" disabled={index===0 || uploading} onClick={() => setPhotoDrafts(current => {const next=[...current]; [next[index-1],next[index]]=[next[index],next[index-1]]; return next;})}>↑</button><button type="button" disabled={index===photoDrafts.length-1 || uploading} onClick={() => setPhotoDrafts(current => {const next=[...current]; [next[index+1],next[index]]=[next[index],next[index+1]]; return next;})}>↓</button><button type="button" disabled={index===0 || uploading} onClick={() => setPhotoDrafts(current => [current[index], ...current.filter((_, photoIndex) => photoIndex !== index)])}>Set as cover</button><button type="button" disabled={uploading || photoDrafts.length<=1} onClick={() => setPhotoDrafts(current => current.filter((_,i)=>i!==index))}>Remove</button></div></div>)}</fieldset>}
    {authorized && editing && <div className={styles.actions}><button className={styles.edit} type="button" disabled={uploading || status === 'Saving…'} onClick={save}>Save changes</button><button type="button" disabled={uploading || status === 'Saving…'} onClick={cancel}>Cancel</button></div>}
    {status && <p role="status">{status}</p>}
  </section>;
}
