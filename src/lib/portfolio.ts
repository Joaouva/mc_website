import { createClient } from '@supabase/supabase-js';
import fallbackContent from '@/data/portfolio.json';
import type { PortfolioData } from '@/data/types';

export function normalizePortfolioContent(value: unknown): PortfolioData {
  if (!value || typeof value !== 'object') return fallbackContent as PortfolioData;
  const saved = value as Partial<PortfolioData>;
  const defaults = fallbackContent as PortfolioData;
  return {
    ...defaults,
    ...saved,
    general: { ...defaults.general, ...saved.general },
    contact: { ...defaults.contact, ...saved.contact },
    home: {
      ...defaults.home,
      ...saved.home,
      selectedProjectSlugs: Array.isArray(saved.home?.selectedProjectSlugs)
        ? saved.home.selectedProjectSlugs
        : (Array.isArray(saved.projects) ? saved.projects : defaults.projects).slice(0, 2).map(project => project.slug),
    },
    footer: { ...defaults.footer, ...saved.footer },
    navigation: { ...defaults.navigation, ...saved.navigation },
    projects: Array.isArray(saved.projects) ? saved.projects : defaults.projects,
    team: Array.isArray(saved.team) ? saved.team : defaults.team,
    curriculum: Array.isArray(saved.curriculum) ? saved.curriculum : defaults.curriculum,
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return fallbackContent as PortfolioData;

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.from('portfolio_content').select('content').eq('id', 1).maybeSingle();
  if (error || !data?.content) return fallbackContent as PortfolioData;
  return normalizePortfolioContent(data.content);
}
