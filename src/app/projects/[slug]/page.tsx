import Link from 'next/link';
import type { Metadata } from 'next';
import styles from './project-detail.module.css';
import { CATEGORY_LABELS } from '@/data/types';
import { getPortfolioData } from '@/lib/portfolio';
import ContentFieldsEditor from '@/components/ContentFieldsEditor';

interface Props { params: Promise<{ slug: string }>; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getPortfolioData();
  const project = projects.find((item) => item.slug === slug);
  return { title: project?.title ?? 'Projeto não encontrado', description: project?.description };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const { projects } = await getPortfolioData();
  const project = projects.find((item) => item.slug.toLowerCase() === slug.toLowerCase());

  if (!project) {
    return <div className={styles.notFoundWrapper}><h1>404</h1><Link href="/projects">Voltar aos projetos</Link></div>;
  }
  const projectIndex = projects.indexOf(project);

  return (
    <article className={styles.container}>
      <header className={styles.headerInfo}>
        <Link href="/projects" className={styles.backBtn}>← Projetos</Link>
        <p>{CATEGORY_LABELS[project.category] ?? project.category}</p>
        <h1 className={styles.title}>{project.title}</h1>
      </header>
      <ContentFieldsEditor fields={[
        { path: `projects.${projectIndex}.title`, label: 'Project title', value: project.title },
        { path: `projects.${projectIndex}.category`, label: 'Tipologia', value: project.category },
        { path: `projects.${projectIndex}.description`, label: 'Description', value: project.description, multiline: true },
        { path: `projects.${projectIndex}.location`, label: 'Location', value: project.location },
        { path: `projects.${projectIndex}.year`, label: 'Year', value: project.year },
      ]} photos={{ path: `projects.${projectIndex}.images`, values: project.images }} startEditing={project.title === 'New project'} topEditButton />
      <section className={styles.contentSplit}>
        <div className={styles.description}><p>{project.description}</p></div>
        <dl className={styles.sidebar}>
          <div><dt>Tipologia</dt><dd>{CATEGORY_LABELS[project.category] ?? project.category}</dd></div>
          <div><dt>Localização</dt><dd>{project.location}</dd></div>
          <div><dt>Ano</dt><dd>{project.year}</dd></div>
        </dl>
      </section>
    </article>
  );
}
