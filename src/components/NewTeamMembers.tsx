'use client';

import Image from 'next/image';
import type { Dispatch, SetStateAction } from 'react';
import ImageUploader from './ImageUploader';
import styles from './SectionEditor.module.css';

export type NewTeamMember = {
  name: string;
  role: string;
  bio: string;
  photo: string;
  active: boolean;
};

export default function NewTeamMembers({ members, onChange, onBusy, uploading }: {
  members: NewTeamMember[];
  onChange: Dispatch<SetStateAction<NewTeamMember[]>>;
  onBusy: (index: number, busy: boolean) => void;
  uploading: boolean;
}) {
  function update(index: number, patch: Partial<NewTeamMember>) {
    onChange(current => current.map((member, i) => i === index ? { ...member, ...patch } : member));
  }

  return <div className={styles.photos}>
    {members.map((member, index) => <fieldset className={styles.photos} key={index}>
      <legend>New team member {index + 1}</legend>
      <label className={styles.field}>Name<input required value={member.name} onChange={event => update(index, { name: event.target.value })} /></label>
      <label className={styles.field}>Role<input value={member.role} onChange={event => update(index, { role: event.target.value })} /></label>
      <label className={styles.field}>Biography<textarea value={member.bio} onChange={event => update(index, { bio: event.target.value })} /></label>
      {member.photo && <div className={styles.preview}><Image src={member.photo} alt="Team member preview" fill sizes="320px" /></div>}
      <ImageUploader multiple={false} onBusy={busy => onBusy(index, busy)} onUploaded={urls => { if (urls[0]) update(index, { photo: urls[0] }); }} />
      <label className={styles.field}><span>Active</span><input type="checkbox" checked={member.active} onChange={event => update(index, { active: event.target.checked })} /></label>
      <button type="button" disabled={uploading} onClick={() => onChange(current => current.filter((_, i) => i !== index))}>Remove draft</button>
    </fieldset>)}
    <button type="button" className={`btn-minimal ${styles.addMember}`} disabled={uploading} onClick={() => onChange(current => [...current, { name: '', role: '', bio: '', photo: '', active: true }])}>Add team member</button>
  </div>;
}
