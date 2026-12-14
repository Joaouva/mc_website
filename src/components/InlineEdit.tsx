'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './InlineEdit.module.css';
import { useCMS } from './CMSProvider';

export default function InlineEdit({ path, value, displayValue, multiline = false, startEditing = false }: { path: string; value: string; displayValue?: string; multiline?: boolean; startEditing?: boolean }) {
  const router = useRouter();
  const { authorized, editingId, beginEditing, endEditing } = useCMS();
  const id = `inline:${path}`;
  const [draft,setDraft] = useState(value);
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState('');
  const editing = editingId === id || (startEditing && !editingId);
  const save = async () => {
    setBusy(true); setStatus('');
    try {
      const response = await fetch('/api/save-content',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({path,value:draft})});
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Save failed');
      endEditing(id); router.refresh();
    } catch(error) {setStatus(error instanceof Error ? error.message : 'Save failed');}
    finally {setBusy(false);}
  };
  if (!authorized) return <>{displayValue ?? value}</>;
  return <span className={styles.visualInline} onClick={event=>{if(editing) {event.preventDefault(); event.stopPropagation();}}}>
    {editing ? <><textarea aria-label="Edit text" rows={multiline?3:1} className={styles.visualField} value={draft} onChange={event=>setDraft(event.target.value)} /><span className={styles.visualActions}><button type="button" className={styles.action} disabled={busy || draft===value} onClick={()=>void save()}>Save</button><button type="button" className={styles.cancel} disabled={busy} onClick={()=>{endEditing(id);setDraft(value);setStatus('');}}>Cancel</button></span></> : <>{displayValue ?? value} <button type="button" className={styles.action} onClick={event=>{event.preventDefault();event.stopPropagation();if(beginEditing(id))setDraft(value);}}>Edit</button></>}
    {status && <small role="alert">{status}</small>}
  </span>;
}
