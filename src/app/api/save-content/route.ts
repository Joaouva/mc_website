import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import type { PortfolioData } from '@/data/types';
import { normalizePortfolioContent } from '@/lib/portfolio';
import { randomUUID } from 'node:crypto';

type NewTeamMember = Omit<PortfolioData['team'][number], 'slug'>;

function isNewTeamMember(value: unknown): value is NewTeamMember {
  if (!value || typeof value !== 'object') return false;
  const member = value as Record<string, unknown>;
  return typeof member.name === 'string' && member.name.trim().length > 0 && member.name.length <= 200
    && typeof member.role === 'string' && member.role.length <= 200
    && typeof member.bio === 'string' && member.bio.length <= 20000
    && typeof member.photo === 'string' && /^https:\/\//.test(member.photo)
    && typeof member.active === 'boolean';
}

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
  return user?.app_metadata?.role === 'admin' ? client : null;
}

export async function GET() {
  const client = await getAuthenticatedClient();
  if (!client) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await client.from('portfolio_content').select('content').eq('id', 1).maybeSingle();
  if (error) return NextResponse.json({ error: `Could not load saved content: ${error.message}` }, { status: 500 });
  return NextResponse.json({ content: data?.content ? normalizePortfolioContent(data.content) : null });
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

export async function PATCH(request: Request) {
  const client = await getAuthenticatedClient();
  if (!client) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  const allowedPath = /^(projectsPageTitle|general\.(name|title|description|studioName|logoUrl|profileImage)|general\.bio\.\d+|contact\.(email|phone|address|instagram|linkedin)|home\.(heroImage|heroKicker|heroTitle|heroLink|introCaption|statementKicker|statementTitle|statementLink|projectsTitle|projectsLink|selectedProjectSlugs)|footer\.(monogram|projectsLabel|aboutLabel|contactLabel|location|rights)|navigation\.(projects|about|team|contact)|curriculum\.\d+\.(title|period|description)|projects\.\d+\.(title|slug|category|year|location|description|tags|images)|team\.\d+\.(name|role|bio|active|photo))$/;
  let updates: Array<{ path: string; value: unknown }>;
  let newTeamMembers: NewTeamMember[] = [];
  let finalizeProjectSlug: string | undefined;
  try {
    const body = await request.json() as { path?: string; value?: unknown; updates?: Array<{ path?: string; value?: unknown }>; newTeamMembers?: unknown; finalizeProjectSlug?: unknown };
    if (body.finalizeProjectSlug !== undefined) {
      if (typeof body.finalizeProjectSlug !== 'string' || !body.finalizeProjectSlug) {
        return NextResponse.json({ success: false, message: 'Invalid draft project.' }, { status: 400 });
      }
      finalizeProjectSlug = body.finalizeProjectSlug;
    }
    if (body.newTeamMembers !== undefined) {
      if (!Array.isArray(body.newTeamMembers) || body.newTeamMembers.length > 100 || !body.newTeamMembers.every(isNewTeamMember)) {
        return NextResponse.json({ success: false, message: 'Invalid new team member.' }, { status: 400 });
      }
      newTeamMembers = body.newTeamMembers;
    }
    updates = Array.isArray(body.updates)
      ? body.updates.filter((update): update is { path: string; value: unknown } => typeof update.path === 'string').map(({ path, value }) => ({ path, value }))
      : body.path ? [{ path: body.path, value: body.value }] : [];
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON payload.' }, { status: 400 });
  }
  if ((!updates.length && !newTeamMembers.length && !finalizeProjectSlug) || updates.length > 100 || updates.some(({ path }) => !allowedPath.test(path))) {
    return NextResponse.json({ success: false, message: 'Invalid content update.' }, { status: 400 });
  }
  const { data: row, error: loadError } = await client.from('portfolio_content').select('content, updated_at').eq('id', 1).single();
  if (loadError || !row) return NextResponse.json({ success: false, message: loadError?.message ?? 'Portfolio not found.' }, { status: 500 });
  const content = structuredClone(normalizePortfolioContent(row.content));
  if (finalizeProjectSlug) {
    const index = content.projects.findIndex(project => project.slug === finalizeProjectSlug && project.isDraft);
    if (index < 0 || updates.some(({ path }) => !path.startsWith(`projects.${index}.`))) {
      return NextResponse.json({ success: false, message: 'Draft project changed. Reload and try again.' }, { status: 409 });
    }
    content.projects[index].isDraft = false;
  }
  for (const { path, value } of updates) {
    if (path === 'home.selectedProjectSlugs' && (!Array.isArray(value)
      || value.some(slug => typeof slug !== 'string' || !content.projects.some(project => project.slug === slug))
      || new Set(value).size !== value.length)) {
      return NextResponse.json({ success: false, message: 'Invalid selected projects.' }, { status: 400 });
    }
    const parts = path.split('.');
    let target: unknown = content;
    for (const part of parts.slice(0, -1)) {
      if (Array.isArray(target)) target = target[Number(part)];
      else if (target && typeof target === 'object') target = (target as Record<string, unknown>)[part];
      else target = undefined;
    }
    if (!target || typeof target !== 'object' || !(parts.at(-1)! in target)) {
      return NextResponse.json({ success: false, message: `Content field not found: ${path}` }, { status: 400 });
    }
    (target as Record<string, unknown>)[parts.at(-1)!] = value;
  }
  content.team.push(...newTeamMembers.map(({ name, role, bio, photo, active }) => ({
    slug: `member-${randomUUID()}`, name: name.trim(), role, bio, photo, active,
  })));
  const { data: savedRow, error: saveError } = await client.from('portfolio_content').update({ content, updated_at: new Date().toISOString() }).eq('id', 1).eq('updated_at', row.updated_at).select('id').maybeSingle();
  if (saveError) return NextResponse.json({ success: false, message: saveError.message }, { status: 500 });
  if (!savedRow) return NextResponse.json({ success: false, message: 'Content changed in another session. Reload and try again.' }, { status: 409 });
  return NextResponse.json({ success: true });
}
