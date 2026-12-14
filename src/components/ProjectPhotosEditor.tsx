'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import styles from './ProjectPhotosEditor.module.css';

export default function ProjectPhotosEditor({ projectIndex, initialPhotos, title }: { projectIndex: number; initialPhotos: string[]; title: string }) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [authorized, setAuthorized] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const client = createClient();
    client.auth.getUser().then(({ data }) => setAuthorized(Boolean(data.user)));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setAuthorized(Boolean(session?.user)));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => setPhotos(initialPhotos), [initialPhotos]);

  const save = async (nextPhotos: string[]) => {
    setBusy(true);
    try {
      const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: `projects.${projectIndex}.images`, value: nextPhotos }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save project photos.');
      setPhotos(nextPhotos);
      setMessage('Photos saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save project photos.');
    } finally { setBusy(false); }
  };

  return <section className={styles.gallery}>
    {photos.map((photo, index) => <div className={styles.photo} key={`${index}-${photo}`}>
      {photo && <Image src={photo} alt={`${title} — image ${index + 1}`} fill sizes="(max-width: 768px) 100vw, 45vw" />}
      {authorized && <div className={styles.controls}>
        <input aria-label={`Photo ${index + 1} URL`} value={photo} placeholder="Paste image URL" onChange={(event) => setPhotos((current) => current.map((item, photoIndex) => photoIndex === index ? event.target.value : item))} />
        <button type="button" disabled={busy || photos[index] === initialPhotos[index]} onClick={() => save(photos)}>Save photo</button>
        <button type="button" disabled={busy || photos.length <= 1} onClick={() => save(photos.filter((_, photoIndex) => photoIndex !== index))}>Remove</button>
      </div>}
    </div>)}
    {authorized && <button className={styles.add} type="button" disabled={busy} onClick={() => setPhotos((current) => [...current, ''])}>Add photo</button>}
    {message && <p role="status">{message}</p>}
  </section>;
}
