import styles from './projects.module.css';
import type { PortfolioData } from '@/data/types';
import AddProjectButton from '@/components/AddProjectButton';
import ProjectCard from './ProjectCard';
import SectionEditor, { SectionEditControl } from '@/components/SectionEditor';

export default function ProjectsList({ portfolio }: { portfolio: PortfolioData }) {
  return <section className={styles.projects}>
    <header className={styles.header}>
      <p>Projetos · {portfolio.projects.length}</p>
      <SectionEditor id="projects-page-title" inlineControl fields={[
        { path: 'projectsPageTitle', label: 'Projects page title', value: portfolio.projectsPageTitle, type: 'multiline' },
      ]}>
        <div className={styles.titleWithControl}><h1>{portfolio.projectsPageTitle}</h1><SectionEditControl /></div>
      </SectionEditor>
      <AddProjectButton />
    </header>
    <div className={styles.grid}>
      {portfolio.projects.map((project, index) => <ProjectCard key={project.slug} project={project} priority={index < 4} />)}
    </div>
  </section>;
}
