import ProjectsList from './ProjectsList';
import { getPortfolioData } from '@/lib/portfolio';

export const metadata = {
  title: 'Projetos',
  description: 'Projetos de arquitetura de Manuel Cruchinho Arquitectos.'
};

export default async function ProjectsPage() {
  return <ProjectsList portfolio={await getPortfolioData()} />;
}
