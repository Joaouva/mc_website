import Image from 'next/image';
import Link from 'next/link';
import styles from './projects.module.css';
import { CATEGORY_LABELS, type PortfolioData } from '@/data/types';
import AddProjectButton from '@/components/AddProjectButton';
import InlineEdit from '@/components/InlineEdit';

export default function ProjectsList({ portfolio }: { portfolio: PortfolioData }) {
  const { projects } = portfolio;
  return (
    <section className={styles.projects}>
      <header className={styles.header}>
        <p>Projetos · {projects.length}</p>
        <h1>Uma coleção de lugares pensados a partir do contexto.</h1>
        <AddProjectButton />
      </header>

      <div className={styles.grid}>
        {projects.map((project, index) => (
          <div className={styles.project} key={project.slug}>
            <Link href={`/projects/${project.slug}`} aria-label={`Ver ${project.title}`}>
            <Image
              src={project.images[0]}
              alt={project.title}
              fill
              sizes="(max-width: 480px) 50vw, (max-width: 900px) 33vw, 25vw"
              className={styles.image}
              priority={index < 4}
            />
            </Link>
            <div className={styles.projectInfo}>
              <p><InlineEdit path={`projects.${index}.title`} value={project.title} /></p>
              <span>{CATEGORY_LABELS[project.category] ?? project.category} · <InlineEdit path={`projects.${index}.location`} value={project.location} /></span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
