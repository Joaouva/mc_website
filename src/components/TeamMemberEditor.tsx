'use client';

import { useState } from 'react';
import type { TeamMember } from '@/data/types';
import styles from './InlineEdit.module.css';
import { useCMS } from './CMSProvider';

export default function TeamMemberEditor({ member, index, nameClass, roleClass, bioClass }: { member: TeamMember; index: number; nameClass: string; roleClass: string; bioClass: string }) {
  const { authorized, editingId, beginEditing, endEditing } = useCMS();
  const id = `team:${index}`;
  const editing = editingId === id;
  const [draft, setDraft] = useState(member);
  const [isFormer, setIsFormer] = useState(!member.active);
  const [status, setStatus] = useState('');
  if (!authorized) return <><h3 className={nameClass}>{member.name}</h3><p className={roleClass}>{member.role}</p><p className={bioClass}>{member.bio}</p></>;
  if (!editing) return <><h3 className={nameClass}>{member.name}</h3><p className={roleClass}>{member.role}</p><p className={bioClass}>{member.bio}</p><button className={styles.action} onClick={() => { if (!beginEditing(id)) return; setDraft(member); setIsFormer(!member.active); }}>Edit team member</button></>;
  const update = (key: 'name' | 'role' | 'bio', value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const save = async () => {
    setStatus('Saving…');
    try {
      const response = await fetch('/api/save-content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ updates: [
        { path: `team.${index}.name`, value: draft.name },
        { path: `team.${index}.role`, value: draft.role },
        { path: `team.${index}.bio`, value: draft.bio },
        { path: `team.${index}.active`, value: !isFormer },
      ] }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not save team member.');
      setStatus('Saved');
      endEditing(id);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not save team member.'); }
  };
  return <div className={styles.teamFields}>
    <input aria-label="Name" value={draft.name} onChange={(event) => update('name', event.target.value)} />
    <input aria-label="Role" value={draft.role} onChange={(event) => update('role', event.target.value)} />
    <textarea aria-label="Bio" value={draft.bio} onChange={(event) => update('bio', event.target.value)} />
    <label className={styles.formerToggle}><input type="checkbox" checked={isFormer} onChange={(event) => setIsFormer(event.target.checked)} /><span>Ex-Colaborador</span></label>
    <div><button className={styles.action} onClick={save}>Save</button><button className={styles.cancel} onClick={() => { setDraft(member); setIsFormer(!member.active); endEditing(id); setStatus(''); }}>Cancel</button></div>
    {status && <small role="status">{status}</small>}
  </div>;
}
