'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import styles from './InlineEdit.module.css';

export default function InlineEdit({ path, value, displayValue, multiline = false, startEditing = false }: { path: string; value: string; displayValue?: string; multiline?: boolean; startEditing?: boolean }) {
  const router = useRouter();
  const [authorized,setAuthorized] = useState(false);
  const [editing,setEditing] = useState(startEditing);
  const [draft,setDraft] = useState(value);
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState('');
  useEffect(() => {
    const client = createClient();
    client.auth.getUser().then(({data}) => setAuthorized(Boolean(data.user)));
    const {data:{subscription}} = client.auth.onAuthStateChange((_event,session)=>setAuthorized(Boolean(session?.user)));
    return ()=>subscription.unsubscribe();
  },[]);
  const save = async () => {
    setBusy(true); setStatus('');
    try {
      const response = await fetch('/api/save-content',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({path,value:draft})});
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Save failed');
      setEditing(false); router.refresh();
    } catch(error) {setStatus(error instanceof Error ? error.message : 'Save failed');}
    finally {setBusy(false);}
  };
  if (!authorized) return <>{displayValue ?? value}</>;
  return <span className={styles.visualInline} onClick={event=>{if(editing) {event.preventDefault(); event.stopPropagation();}}}>
    {editing ? <><textarea aria-label="Edit text" rows={multiline?3:1} className={styles.visualField} value={draft} onChange={event=>setDraft(event.target.value)} /><span className={styles.visualActions}><button type="button" className={styles.action} disabled={busy || draft===value} onClick={()=>void save()}>Save</button><button type="button" className={styles.cancel} disabled={busy} onClick={()=>{setEditing(false);setStatus('');}}>Cancel</button></span></> : <>{displayValue ?? value} <button type="button" className={styles.action} onClick={event=>{event.preventDefault();event.stopPropagation();setDraft(value);setEditing(true);}}>Edit</button></>}
    {status && <small role="alert">{status}</small>}
  </span>;
}
