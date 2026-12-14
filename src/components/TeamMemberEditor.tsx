'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { TeamMember } from '@/data/types';
import styles from './InlineEdit.module.css';

export default function TeamMemberEditor({ member, index, nameClass, roleClass, bioClass }: { member: TeamMember; index: number; nameClass: string; roleClass: string; bioClass: string }) {
  const [authorized, setAuthorized] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(member);
  const [isFormer, setIsFormer] = useState(!member.active);
  const [status, setStatus] = useState('');
  useEffect(() => {
    const client = createClient();
    client.auth.getUser().then(({ data }) => setAuthorized(Boolean(data.user)));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setAuthorized(Boolean(session?.user)));
    return () => subscription.unsubscribe();
  }, []);
  if (!authorized) return <><h3 className={nameClass}>{member.name}</h3><p className={roleClass}>{member.role}</p><p className={bioClass}>{member.bio}</p></>;
  if (!editing) return <><h3 className={nameClass}>{member.name}</h3><p className={roleClass}>{member.role}</p><p className={bioClass}>{member.bio}</p><button className={styles.action} onClick={() => { setDraft(member); setIsFormer(!member.active); setEditing(true); }}>Edit team member</button></>;
  const update = (key: 'name' | 'role' | 'bio', value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const save = async () => {
    setStatus('Saving…');
    try {
      for (const key of ['name', 'role', 'bio'] as const) {
        const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: `team.${index}.${key}`, value: draft[key] }) });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save team member.');
      }
      const activeResponse = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: `team.${index}.active`, value: !isFormer }) });
      const activeResult = await activeResponse.json();
      if (!activeResponse.ok || !activeResult.success) throw new Error(activeResult.message ?? 'Could not save former colleague status.');
      setStatus('Saved');
      setEditing(false);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save team member.'); }
  };
  return <div className={styles.teamFields}>
    <input aria-label="Name" value={draft.name} onChange={(event) => update('name', event.target.value)} />
    <input aria-label="Role" value={draft.role} onChange={(event) => update('role', event.target.value)} />
    <textarea aria-label="Bio" value={draft.bio} onChange={(event) => update('bio', event.target.value)} />
    <label className={styles.formerToggle}><input type="checkbox" checked={isFormer} onChange={(event) => setIsFormer(event.target.checked)} /><span>Ex-Colaborador</span></label>
    <div><button className={styles.action} onClick={save}>Save</button><button className={styles.cancel} onClick={() => { setDraft(member); setIsFormer(!member.active); setEditing(false); setStatus(''); }}>Cancel</button></div>
    {status && <small role="status">{status}</small>}
  </div>;
}
