import styles from './projects.module.css';
import type { PortfolioData } from '@/data/types';
import AddProjectButton from '@/components/AddProjectButton';
import ProjectCard from './ProjectCard';

export default function ProjectsList({ portfolio }: { portfolio: PortfolioData }) {
  return <section className={styles.projects}>
    <header className={styles.header}>
      <p>Projetos · {portfolio.projects.length}</p>
      <h1>Uma coleção de lugares pensados a partir do contexto.</h1>
      <AddProjectButton />
    </header>
    <div className={styles.grid}>
      {portfolio.projects.map((project, index) => <ProjectCard key={project.slug} project={project} priority={index < 4} />)}
    </div>
  </section>;
}
