'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import styles from './InlineEdit.module.css';

export default function InlineEdit({ path, value, multiline = false, startEditing = false }: { path: string; value: string; multiline?: boolean; startEditing?: boolean }) {
  const [authorized, setAuthorized] = useState(false);
  const [editing, setEditing] = useState(startEditing);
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
  if (!editing) return <span className={styles.inline}><span>{savedValue}</span> <button type="button" className={styles.action} onClick={() => setEditing(true)}>Edit</button></span>;
  const Field = multiline ? 'textarea' : 'input';
  return <span className={styles.inline}><Field className={multiline ? styles.multiline : styles.field} value={draft} onChange={(event) => setDraft(event.target.value)} style={multiline ? undefined : { width: `${Math.max(8, draft.length + 1)}ch` }} />{draft !== savedValue && <button type="button" className={styles.action} onClick={async () => {
    try {
      const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, value: draft }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save this change.');
      setSavedValue(draft);
      setEditing(false);
      setStatus('Saved');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save this change.');
    }
  }}>Save</button>}<button type="button" className={styles.cancel} onClick={() => { setDraft(savedValue); setStatus(''); setEditing(false); }}>Cancel</button> {status && <small role="status">{status}</small>}</span>;
}
