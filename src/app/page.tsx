import HomeExperience from './HomeExperience';
import { getPortfolioData } from '@/lib/portfolio';

export default async function Home() {
  return <HomeExperience portfolio={await getPortfolioData()} />;
}
