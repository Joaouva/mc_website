'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function InlineEdit({ path, value, multiline = false }: { path: string; value: string; multiline?: boolean }) {
  const [authorized, setAuthorized] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [savedValue, setSavedValue] = useState(value);
  const [status, setStatus] = useState('');
  useEffect(() => {
    const client = createClient();
    client.auth.getUser().then(({ data }) => setAuthorized(Boolean(data.user)));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setAuthorized(Boolean(session?.user)));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => { setDraft(value); setSavedValue(value); }, [value]);
  if (!authorized) return <>{savedValue}</>;
  if (!editing) return <span>{savedValue} <button type="button" className="inline-edit-button" onClick={() => setEditing(true)}>Edit</button></span>;
  const Field = multiline ? 'textarea' : 'input';
  return <span><Field value={draft} onChange={(event) => setDraft(event.target.value)} />{draft !== savedValue && <button type="button" className="inline-edit-button" onClick={async () => {
    const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, value: draft }) });
    const result = await response.json();
    setStatus(result.success ? 'Guardado' : result.message ?? 'Falha ao guardar');
    if (result.success) { setSavedValue(draft); setEditing(false); }
  }}>Save</button>} {status && <small role="status">{status}</small>}</span>;
}
