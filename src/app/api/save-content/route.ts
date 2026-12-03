import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import type { PortfolioData } from '@/data/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function getAuthenticatedClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  const cookieStore = await cookies();
  const client = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { data: { user } } = await client.auth.getUser();
  return user ? client : null;
}

export async function GET() {
  const client = await getAuthenticatedClient();
  if (!client) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await client.from('portfolio_content').select('content').eq('id', 1).maybeSingle();
  if (error) return NextResponse.json({ error: `Could not load saved content: ${error.message}` }, { status: 500 });
  return NextResponse.json({ content: data?.content ?? null });
}

export async function POST(request: Request) {
  const client = await getAuthenticatedClient();
  if (!client) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });

  let content: PortfolioData;
  try {
    content = await request.json() as PortfolioData;
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!content?.general || !content?.contact || !Array.isArray(content.projects) || !Array.isArray(content.team)) {
    return NextResponse.json({ success: false, message: 'Invalid portfolio content.' }, { status: 400 });
  }

  const { data: savedRow, error } = await client
    .from('portfolio_content')
    .upsert({ id: 1, content, updated_at: new Date().toISOString() })
    .select('id, updated_at')
    .single();
  if (error) return NextResponse.json({ success: false, message: `Could not save content: ${error.message}` }, { status: 500 });
  if (!savedRow) return NextResponse.json({ success: false, message: 'Supabase did not confirm the save.' }, { status: 500 });
  return NextResponse.json({ success: true, message: 'Content saved to Supabase.', updatedAt: savedRow.updated_at });
}
