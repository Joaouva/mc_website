'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type CMSContextValue = {
  authorized: boolean;
  ready: boolean;
  editingId: string | null;
  beginEditing: (id: string) => boolean;
  endEditing: (id: string) => void;
};

const CMSContext = createContext<CMSContextValue | null>(null);

export function CMSProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [ready, setReady] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingPath, setEditingPath] = useState(pathname);

  if (editingPath !== pathname) {
    setEditingPath(pathname);
    setEditingId(null);
  }

  useEffect(() => {
    const client = createClient();
    void client.auth.getUser().then(({ data }) => {
      setAuthorized(data.user?.app_metadata?.role === 'admin');
      setReady(true);
    });
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      const isAdmin = session?.user?.app_metadata?.role === 'admin';
      setAuthorized(isAdmin);
      if (!isAdmin) setEditingId(null);
      setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo<CMSContextValue>(() => ({
    authorized,
    ready,
    editingId,
    beginEditing: (id) => {
      if (editingId && editingId !== id) return false;
      setEditingId(id);
      return true;
    },
    endEditing: (id) => setEditingId((current) => current === id ? null : current),
  }), [authorized, editingId, ready]);

  return <CMSContext.Provider value={value}>{children}</CMSContext.Provider>;
}

export function useCMS() {
  const context = useContext(CMSContext);
  if (!context) throw new Error('useCMS must be used within CMSProvider.');
  return context;
}
