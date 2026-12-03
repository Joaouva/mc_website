'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AddProjectButton() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const client = createClient();
    client.auth.getUser().then(({ data }) => setAuthorized(Boolean(data.user)));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setAuthorized(Boolean(session?.user)));
    return () => subscription.unsubscribe();
  }, []);
  if (!authorized) return null;
  return <button type="button" className="btn-minimal" disabled={busy} onClick={async () => {
    setBusy(true);
    const response = await fetch('/api/projects', { method: 'POST' });
    const result = await response.json();
    setBusy(false);
    if (result.success) router.push(`/projects/${result.slug}`);
  }}>{busy ? 'Adding…' : 'Add project'}</button>;
}
