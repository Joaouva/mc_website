import { createClient } from '@supabase/supabase-js';
import fallbackContent from '@/data/portfolio.json';
import type { PortfolioData } from '@/data/types';

export async function getPortfolioData(): Promise<PortfolioData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return fallbackContent as PortfolioData;

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.from('portfolio_content').select('content').eq('id', 1).maybeSingle();
  if (error || !data?.content) return fallbackContent as PortfolioData;
  return data.content as PortfolioData;
}
