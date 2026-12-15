'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCMS } from './CMSProvider';

export default function AddProjectButton() {
  const router = useRouter();
  const { authorized } = useCMS();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!authorized) return null;
  return <><button type="button" className="btn-minimal" disabled={busy} onClick={async () => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/projects', { method: 'POST' });
      const result = await response.json();
      if (!response.ok || !result.success || !result.slug) throw new Error(result.message ?? 'Could not create project.');
      router.push(`/projects/${result.slug}?new=1`);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not create project.');
    } finally {
      setBusy(false);
    }
  }}>{busy ? 'Adding…' : 'Add project'}</button>{error && <span role="alert">{error}</span>}</>;
}
