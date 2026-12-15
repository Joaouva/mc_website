'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CATEGORY_LABELS, type Project } from '@/data/types';
import { useCMS } from '@/components/CMSProvider';
import styles from './projects.module.css';

export default function ProjectCard({ project, priority }: { project: Project; priority: boolean }) {
  const router = useRouter();
  const { authorized, editingId, beginEditing, endEditing } = useCMS();
  const id = `project-title:${project.slug}`;
  const editing = editingId === id;
  const [title, setTitle] = useState(project.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(method: 'PATCH' | 'DELETE') {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/projects', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: project.slug, title }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not update project.');
      endEditing(id);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update project.');
    } finally {
      setBusy(false);
    }
  }

  return <div className={styles.project}>
    <Link href={`/projects/${project.slug}`} aria-label={`Ver ${project.title}`}>
      <Image src={project.images[0]} alt={project.title} fill
        sizes="(max-width: 480px) 50vw, (max-width: 900px) 33vw, 25vw"
        className={styles.image} priority={priority} />
    </Link>
    <div className={styles.projectInfo}>
      {editing ? <input aria-label="Project title" className={styles.titleInput} value={title}
        maxLength={200} onChange={event => setTitle(event.target.value)} />
        : <p>{project.title}</p>}
      <span>{CATEGORY_LABELS[project.category] ?? project.category} · {project.location}</span>
    </div>
    {authorized && <div className={styles.cardControls}>
      {editing ? <>
        <button type="button" disabled={busy || !title.trim()} onClick={() => void submit('PATCH')}>Save</button>
        <button type="button" disabled={busy} onClick={() => { endEditing(id); setError(''); }}>Cancel</button>
      </> : <>
        <button type="button" disabled={Boolean(editingId) || busy} onClick={() => {
          if (beginEditing(id)) { setTitle(project.title); setError(''); }
        }}>Edit</button>
        <button type="button" disabled={Boolean(editingId) || busy} onClick={() => {
          if (window.confirm(`Apagar o projeto «${project.title}»? Esta ação não pode ser desfeita.`)) void submit('DELETE');
        }}>Delete</button>
      </>}
      {error && <p role="alert" className={styles.cardError}>{error}</p>}
    </div>}
  </div>;
}
