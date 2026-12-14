import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { PortfolioData } from '@/data/types';

export async function POST() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ success: false, message: 'Supabase is not configured.' }, { status: 500 });
  const cookieStore = await cookies();
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { data: { user } } = await client.auth.getUser();
  if (user?.app_metadata?.role !== 'admin') return NextResponse.json({ success: false, message: 'An administrator session is required.' }, { status: 401 });

  const { data: row, error: loadError } = await client.from('portfolio_content').select('content').eq('id', 1).single();
  if (loadError || !row) return NextResponse.json({ success: false, message: loadError?.message ?? 'Portfolio content not found.' }, { status: 500 });
  const content = row.content as PortfolioData;
  const slug = `new-project-${Date.now()}`;
  content.projects.push({ slug, title: 'New project', category: 'residential', year: String(new Date().getFullYear()), location: '', description: '', tags: [], images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200'] });
  const { error } = await client.from('portfolio_content').update({ content, updated_at: new Date().toISOString() }).eq('id', 1);
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  return NextResponse.json({ success: true, slug });
}
