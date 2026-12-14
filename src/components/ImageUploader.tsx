'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ImageUploader({ onUploaded, multiple = true, onBusy }: { onUploaded: (urls: string[]) => void; multiple?: boolean; onBusy?: (busy: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [dragging, setDragging] = useState(false);
  async function upload(files: File[]) {
    if (busy || !files.length) return;
    setBusy(true); onBusy?.(true);
    const urls: string[] = [];
    const errors: string[] = [];
    try {
      const client = createClient();
      const { data: { user } } = await client.auth.getUser();
      if (!user || user.app_metadata?.role !== 'admin') throw new Error('An administrator session is required to upload images.');
      for (const [index, file] of files.entries()) {
        setStatus(`Uploading ${index + 1} of ${files.length}…`);
        const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[file.type];
        if (!ext || file.size > 6 * 1024 * 1024) { errors.push(file.name + ': use JPG, PNG or WebP up to 6 MB'); continue; }
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const bucket = client.storage.from('portfolio-images');
        const { error } = await bucket.upload(path, file, { contentType: file.type, upsert: false });
        if (error) errors.push(file.name + ': ' + error.message);
        else urls.push(bucket.getPublicUrl(path).data.publicUrl);
      }
      if (urls.length) onUploaded(urls);
      setStatus(errors.length ? errors.join('; ') : `${urls.length} photo(s) uploaded. Save changes to publish.`);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Upload failed.'); }
    finally { setBusy(false); onBusy?.(false); }
  }
  return <div onDragEnter={event => { event.preventDefault(); setDragging(true); }} onDragOver={event => event.preventDefault()} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={event => { event.preventDefault(); setDragging(false); const files = Array.from(event.dataTransfer.files); void upload(multiple ? files : files.slice(0, 1)); }} style={{ border: '1px dashed #999', padding: '1rem', background: dragging ? '#fff' : 'transparent' }}>
    <label>Drag photos here or choose files <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} disabled={busy} onChange={event => { const files = Array.from(event.target.files ?? []); event.target.value = ''; void upload(files); }} /></label>
    <p role="status">{status || 'JPG, PNG, WebP · up to 6 MB each'}</p>
  </div>;
}
