import Link from 'next/link';
import type { Metadata } from 'next';
import styles from './project-detail.module.css';
import { CATEGORY_LABELS } from '@/data/types';
import { getPortfolioData } from '@/lib/portfolio';
import SectionEditor from '@/components/SectionEditor';
import Image from 'next/image';

interface Props { params: Promise<{ slug: string }>; searchParams: Promise<{ edit?: string; new?: string }>; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getPortfolioData();
  const project = projects.find((item) => item.slug === slug);
  return { title: project?.title ?? 'Projeto não encontrado', description: project?.description };
}

export default async function ProjectDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { edit, new: newProject } = await searchParams;
  const { projects } = await getPortfolioData();
  const project = projects.find((item) => item.slug.toLowerCase() === slug.toLowerCase());

  if (!project) {
    return <div className={styles.notFoundWrapper}><h1>404</h1><Link href="/projects">Voltar aos projetos</Link></div>;
  }
  const projectIndex = projects.indexOf(project);
  const isNewProject = newProject === '1' && project.isDraft === true;

  const path = `projects.${projectIndex}`;

  return (
    <SectionEditor id={`project-${project.slug}`} floatingEdit floatingActions startEditing={isNewProject || edit === '1'}
      draftProject={project.isDraft ? { slug: project.slug, discardOnCancel: isNewProject } : undefined}
      closeHref={edit === '1' ? `/projects/${encodeURIComponent(project.slug)}` : undefined} fields={[
      { path: `${path}.title`, label: 'Project title', value: project.title },
      { path: `${path}.description`, label: 'Description', value: project.description, type: 'multiline' },
      { path: `${path}.category`, label: 'Category', value: project.category },
      { path: `${path}.location`, label: 'Location', value: project.location },
      { path: `${path}.year`, label: 'Year', value: project.year },
    ]} photos={{ path: `${path}.images`, values: project.images }}>
    <article className={styles.container}>
      <header className={styles.headerInfo}>
        <Link href="/projects" className={styles.backBtn}>← Projetos</Link>
        <p>{CATEGORY_LABELS[project.category] ?? project.category}</p>
        <h1 className={styles.title}>{project.title}</h1>
      </header> 
      <div className={styles.detailImagesRow}>
        {project.images.map((photo, index) => <div className={styles.imageCardHalf} key={`${index}-${photo}`}>
          <Image src={photo} alt={`${project.title} — ${index + 1}`} fill sizes="(max-width: 768px) 100vw, 45vw" className={styles.galleryImage} />
        </div>)}
      </div>
      <section className={styles.contentSplit}>
        <div className={styles.description}><p>{project.description}</p></div>
        <dl className={styles.sidebar}>
          <div><dt>Tipologia</dt><dd>{CATEGORY_LABELS[project.category] ?? project.category}</dd></div>
          <div><dt>Localização</dt><dd>{project.location}</dd></div>
          <div><dt>Ano</dt><dd>{project.year}</dd></div>
        </dl>
      </section>
    </article>
    </SectionEditor>
  );
}
