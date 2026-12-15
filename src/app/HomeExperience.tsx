'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './page.module.css';
import type { PortfolioData } from '@/data/types';
import PortfolioImage from '@/components/PortfolioImage';
import SectionEditor, { SectionEditControl } from '@/components/SectionEditor';

export default function HomeExperience({ portfolio }: { portfolio: PortfolioData }) {
  const [hasEntered, setHasEntered] = useState(false);
  const { general, projects, home } = portfolio;
  const selectedProjects = home.selectedProjectSlugs
    .map(slug => projects.find(project => project.slug === slug))
    .filter(project => project !== undefined);

  useEffect(() => {
    const timer = window.setTimeout(() => setHasEntered(true), 9000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={styles.experience}>
      <section className={`${styles.intro} ${hasEntered ? styles.introComplete : ''}`} aria-hidden={hasEntered}>
        <div className={styles.introLogo}>
          <Image src="/images/mca-logo.png" alt="MCA Arquitetos" width={663} height={266} priority />
        </div>
        <p className={styles.introCaption}>{home.introCaption}</p>
        <button className={styles.enterButton} onClick={() => setHasEntered(true)}>Entrar</button>
      </section>

      <div className={`${styles.home} ${hasEntered ? styles.homeVisible : ''}`}>
        <SectionEditor id="home-hero" fields={[
          { path: 'home.heroImage', label: 'Hero image', value: home.heroImage, type: 'image' },
          { path: 'home.introCaption', label: 'Intro caption', value: home.introCaption },
          { path: 'home.heroKicker', label: 'Hero caption', value: home.heroKicker },
          { path: 'home.heroTitle', label: 'Hero title', value: home.heroTitle, type: 'multiline' },
          { path: 'home.heroLink', label: 'Hero link', value: home.heroLink },
        ]}>
        <section className={styles.hero}>
          <PortfolioImage value={home.heroImage} alt="Arquitetura residencial contemporânea" sizes="100vw" priority imageClassName={styles.heroImage} />
          <div className={styles.heroCaption}>
            <p>{home.heroKicker}</p>
            <h1>{home.heroTitle}</h1>
            <Link href="/projects" className={styles.textLink}>{home.heroLink} <span>↘</span></Link>
          </div>
        </section>
        </SectionEditor>

        <SectionEditor id="home-statement" fields={[
          { path: 'home.statementKicker', label: 'Caption', value: home.statementKicker },
          { path: 'home.statementTitle', label: 'Title', value: home.statementTitle, type: 'multiline' },
          { path: 'general.bio.0', label: 'Introduction', value: general.bio[0] ?? '', type: 'multiline' },
          { path: 'home.statementLink', label: 'Link', value: home.statementLink },
        ]}>
        <section className={styles.statement}>
          <p className={styles.kicker}>{home.statementKicker}</p>
          <div>
            <h2>{home.statementTitle}</h2>
            <p>{general.bio[0] ?? ''}</p>
            <Link href="/practice" className={styles.textLink}>{home.statementLink} <span>↘</span></Link>
          </div>
        </section>
        </SectionEditor>

        <SectionEditor id="home-projects" inlineControl fields={[
          { path: 'home.projectsTitle', label: 'Title', value: home.projectsTitle },
          { path: 'home.projectsLink', label: 'Link', value: home.projectsLink },
        ]} projectSelection={{ path: 'home.selectedProjectSlugs', values: home.selectedProjectSlugs, options: projects }}>
        <section className={styles.selected}>
          <div className={styles.sectionHeading}>
            <div className={styles.headingWithControl}><p>{home.projectsTitle}</p><SectionEditControl /></div>
            <Link href="/projects">{home.projectsLink} <span>↘</span></Link>
          </div>
          <div className={styles.projectPair}>
            {selectedProjects.map((project, index) => (
              <Link href={`/projects/${project.slug}`} className={`${styles.project} ${index === 1 ? styles.projectOffset : ''}`} key={project.slug}>
                <div className={styles.projectImage}><Image src={project.images[0]} alt={project.title} fill sizes="(max-width: 768px) 100vw, 45vw" /></div>
                <div className={styles.projectMeta}><span>{project.title}</span><span>{project.location}, {project.year}</span></div>
              </Link>
            ))}
          </div>
        </section>
        </SectionEditor>
      </div>
    </div>
  );
}
