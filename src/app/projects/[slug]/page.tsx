import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import styles from './project-detail.module.css';
import { CATEGORY_LABELS } from '@/data/types';
import { getPortfolioData } from '@/lib/portfolio';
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

  const [heroImage, ...detailImages] = project.images;

  return (
    <article className={styles.container}>
      <header className={styles.headerInfo}>
        <Link href="/projects" className={styles.backBtn}>← Projetos</Link>
        <p>{CATEGORY_LABELS[project.category] ?? project.category}</p>
        <h1 className={styles.title}><InlineEdit path={`projects.${projects.indexOf(project)}.title`} value={project.title} /></h1>
      </header>
      {heroImage && <div className={styles.imageCardFull}><Image src={heroImage} alt={project.title} fill priority sizes="100vw" className={styles.galleryImage} /></div>}
      <section className={styles.contentSplit}>
        <div className={styles.description}><p><InlineEdit path={`projects.${projects.indexOf(project)}.description`} value={project.description} multiline /></p></div>
        <dl className={styles.sidebar}>
          <div><dt>Tipologia</dt><dd>{CATEGORY_LABELS[project.category] ?? project.category}</dd></div>
          <div><dt>Localização</dt><dd><InlineEdit path={`projects.${projects.indexOf(project)}.location`} value={project.location} /></dd></div>
          <div><dt>Ano</dt><dd><InlineEdit path={`projects.${projects.indexOf(project)}.year`} value={project.year} /></dd></div>
        </dl>
      </section>
      {detailImages.length > 0 && <section className={styles.detailImagesRow}>
        {detailImages.map((image, index) => <div className={styles.imageCardHalf} key={image}>
          <Image src={image} alt={`${project.title} — vista ${index + 2}`} fill sizes="(max-width: 768px) 100vw, 45vw" className={styles.galleryImage} />
        </div>)}
      </section>}
    </article>
  );
}
