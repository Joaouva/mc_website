import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import type { PortfolioData } from '@/data/types';

async function getAdministratorClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const cookieStore = await cookies();
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { data: { user } } = await client.auth.getUser();
  return user?.app_metadata?.role === 'admin' ? client : null;
}

type AdministratorClient = NonNullable<Awaited<ReturnType<typeof getAdministratorClient>>>;

async function loadProjects(client: AdministratorClient) {
  return client.from('portfolio_content').select('content, updated_at').eq('id', 1).single();
}

async function saveProjects(client: AdministratorClient, content: PortfolioData, updatedAt: string) {
  return client.from('portfolio_content')
    .update({ content, updated_at: new Date().toISOString() })
    .eq('id', 1).eq('updated_at', updatedAt).select('id').maybeSingle();
}

async function changeProjects(change: (content: PortfolioData) => NextResponse | void) {
  const client = await getAdministratorClient();
  if (!client) return NextResponse.json({ success: false, message: 'An administrator session is required.' }, { status: 401 });
  const { data: row, error: loadError } = await loadProjects(client);
  if (loadError || !row) return NextResponse.json({ success: false, message: loadError?.message ?? 'Portfolio content not found.' }, { status: 500 });
  const content = structuredClone(row.content) as PortfolioData;
  if (!Array.isArray(content.projects)) return NextResponse.json({ success: false, message: 'Invalid project content.' }, { status: 500 });
  const result = change(content);
  if (result) return result;
  const { data, error } = await saveProjects(client, content, row.updated_at);
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ success: false, message: 'Content changed in another session. Reload and try again.' }, { status: 409 });
  return NextResponse.json({ success: true });
}

export async function POST() {
  const slug = `new-project-${randomUUID()}`;
  const response = await changeProjects(content => {
    content.projects.push({ slug, title: 'New project', category: 'residential', year: String(new Date().getFullYear()), location: '', description: '', tags: [], images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200'] });
  });
  if (!response.ok) return response;
  return NextResponse.json({ success: true, slug });
}

async function readProjectRequest(request: Request): Promise<{ slug?: string; title?: string } | null> {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return null;
    const { slug, title } = body as Record<string, unknown>;
    return { slug: typeof slug === 'string' ? slug : undefined, title: typeof title === 'string' ? title : undefined };
  } catch {
    return null;
  }
}

export async function PATCH(request: Request) {
  const body = await readProjectRequest(request);
  if (!body?.slug || !body.title?.trim() || body.title.length > 200) {
    return NextResponse.json({ success: false, message: 'A project and title are required.' }, { status: 400 });
  }
  const { slug, title } = body;
  return changeProjects(content => {
    const project = content.projects.find(item => item.slug === slug);
    if (!project) return NextResponse.json({ success: false, message: 'Project not found.' }, { status: 404 });
    project.title = title.trim();
  });
}

export async function DELETE(request: Request) {
  const body = await readProjectRequest(request);
  if (!body?.slug) return NextResponse.json({ success: false, message: 'A project is required.' }, { status: 400 });
  const { slug } = body;
  return changeProjects(content => {
    const index = content.projects.findIndex(item => item.slug === slug);
    if (index < 0) return NextResponse.json({ success: false, message: 'Project not found.' }, { status: 404 });
    content.projects.splice(index, 1);
  });
}
