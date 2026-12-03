import Link from 'next/link';
import type { Metadata } from 'next';
import styles from './project-detail.module.css';
import { CATEGORY_LABELS } from '@/data/types';
import { getPortfolioData } from '@/lib/portfolio';
import InlineEdit from '@/components/InlineEdit';
import ProjectPhotosEditor from '@/components/ProjectPhotosEditor';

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

  return (
    <article className={styles.container}>
      <header className={styles.headerInfo}>
        <Link href="/projects" className={styles.backBtn}>← Projetos</Link>
        <p>Tipologia: <InlineEdit path={`projects.${projects.indexOf(project)}.category`} value={project.category} startEditing={project.title === 'New project'} /></p>
        <h1 className={styles.title}><InlineEdit path={`projects.${projects.indexOf(project)}.title`} value={project.title} startEditing={project.title === 'New project'} /></h1>
      </header>
      <ProjectPhotosEditor projectIndex={projects.indexOf(project)} initialPhotos={project.images} title={project.title} />
      <section className={styles.contentSplit}>
        <div className={styles.description}><p><InlineEdit path={`projects.${projects.indexOf(project)}.description`} value={project.description} multiline startEditing={project.title === 'New project'} /></p></div>
        <dl className={styles.sidebar}>
          <div><dt>Tipologia</dt><dd>{CATEGORY_LABELS[project.category] ?? project.category}</dd></div>
          <div><dt>Localização</dt><dd><InlineEdit path={`projects.${projects.indexOf(project)}.location`} value={project.location} startEditing={project.title === 'New project'} /></dd></div>
          <div><dt>Ano</dt><dd><InlineEdit path={`projects.${projects.indexOf(project)}.year`} value={project.year} startEditing={project.title === 'New project'} /></dd></div>
        </dl>
      </section>
    </article>
  );
}
