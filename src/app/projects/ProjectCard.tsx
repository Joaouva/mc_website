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
  const { authorized, editingId } = useCMS();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function deleteProject() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/projects', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: project.slug }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message ?? 'Could not update project.');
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
      <p>{project.title}</p>
      <span>{CATEGORY_LABELS[project.category] ?? project.category} · {project.location}</span>
    </div>
    {authorized && <div className={styles.cardControls}>
      <Link href={`/projects/${encodeURIComponent(project.slug)}?edit=1`} className={styles.cardEdit}
        aria-disabled={Boolean(editingId)} onClick={event => { if (editingId) event.preventDefault(); }}>Edit</Link>
      <button type="button" disabled={Boolean(editingId) || busy} onClick={() => {
        if (window.confirm(`Apagar o projeto «${project.title}»? Esta ação não pode ser desfeita.`)) void deleteProject();
      }}>Delete</button>
      {error && <p role="alert" className={styles.cardError}>{error}</p>}
    </div>}
  </div>;
}
