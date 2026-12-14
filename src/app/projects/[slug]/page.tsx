import Link from 'next/link';
import type { Metadata } from 'next';
import styles from './project-detail.module.css';
import { CATEGORY_LABELS } from '@/data/types';
import { getPortfolioData } from '@/lib/portfolio';
import ContentFieldsEditor from '@/components/ContentFieldsEditor';
import InlineEdit from '@/components/InlineEdit';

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
        <h1 className={styles.title}><InlineEdit path={`projects.${projectIndex}.title`} value={project.title} /></h1>
      </header> 
      <ContentFieldsEditor fields={[]} photos={{ path: `projects.${projectIndex}.images`, values: project.images }} startEditing={project.title === 'New project'} topEditButton />
      <section className={styles.contentSplit}>
        <div className={styles.description}><p><InlineEdit path={`projects.${projectIndex}.description`} value={project.description} multiline /></p></div>
        <dl className={styles.sidebar}>
          <div><dt>Tipologia</dt><dd><InlineEdit path={`projects.${projectIndex}.category`} value={project.category} displayValue={CATEGORY_LABELS[project.category] ?? project.category} /></dd></div>
          <div><dt>Localização</dt><dd><InlineEdit path={`projects.${projectIndex}.location`} value={project.location} /></dd></div>
          <div><dt>Ano</dt><dd><InlineEdit path={`projects.${projectIndex}.year`} value={project.year} /></dd></div>
        </dl>
      </section>
    </article>
  );
}
