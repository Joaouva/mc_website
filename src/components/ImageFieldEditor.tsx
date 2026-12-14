'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCMS } from './CMSProvider';
import ImageUploader from './ImageUploader';
import { withBasePath } from '@/lib/basePath';

export default function ImageFieldEditor({ path, value, alt, className, imageClassName, sizes, priority = false }: { path: string; value: string; alt: string; className?: string; imageClassName?: string; sizes: string; priority?: boolean }) {
  const router = useRouter();
  const { authorized, editingId, beginEditing, endEditing } = useCMS();
  const id = `image:${path}`;
  const editing = editingId === id;
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  async function save() {
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, value: draft }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save image.');
      endEditing(id);
      router.refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save image.'); }
    finally { setBusy(false); }
  }

  return <div className={className} style={className ? undefined : { position: 'absolute', inset: 0 }}>
    <Image src={withBasePath(editing ? draft : value)} alt={alt} fill sizes={sizes} priority={priority} className={imageClassName} />
    {authorized && (editing ? <div style={{ position: 'absolute', inset: 'auto 0 0', zIndex: 2, padding: '.6rem', background: '#fff' }}>
      <ImageUploader multiple={false} onBusy={setBusy} onUploaded={(urls) => { if (urls[0]) setDraft(urls[0]); }} />
      <div style={{ display: 'flex', gap: '.5rem', marginTop: '.5rem' }}>
        <button type="button" disabled={busy || draft === value} onClick={() => void save()}>Save</button>
        <button type="button" disabled={busy} onClick={() => { setDraft(value); setStatus(''); endEditing(id); }}>Cancel</button>
      </div>
      {status && <p role="alert">{status}</p>}
    </div> : <button type="button" style={{ position: 'absolute', zIndex: 2, right: '.5rem', bottom: '.5rem' }} onClick={() => { if (beginEditing(id)) setDraft(value); }}>Edit image</button>)}
  </div>;
}
