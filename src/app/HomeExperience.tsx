'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './page.module.css';
import type { PortfolioData } from '@/data/types';
import InlineEdit from '@/components/InlineEdit';
import ImageFieldEditor from '@/components/ImageFieldEditor';

export default function HomeExperience({ portfolio }: { portfolio: PortfolioData }) {
  const [hasEntered, setHasEntered] = useState(false);
  const { general, projects, home } = portfolio;

  useEffect(() => {
    const timer = window.setTimeout(() => setHasEntered(true), 2600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={styles.experience}>
      <section className={`${styles.intro} ${hasEntered ? styles.introComplete : ''}`} aria-hidden={hasEntered}>
        <div className={styles.introModel}>
          <div className={`${styles.wireBlock} ${styles.wireBlockOne}`} />
          <div className={`${styles.wireBlock} ${styles.wireBlockTwo}`} />
          <div className={`${styles.wireBlock} ${styles.wireBlockThree}`} />
          <div className={styles.wireGround} />
        </div>
        <p className={styles.introMark}><InlineEdit path="footer.monogram" value={portfolio.footer.monogram} /></p>
        <p className={styles.introCaption}><InlineEdit path="home.introCaption" value={home.introCaption} /></p>
        <button className={styles.enterButton} onClick={() => setHasEntered(true)}>Entrar</button>
      </section>

      <div className={`${styles.home} ${hasEntered ? styles.homeVisible : ''}`}>
        <section className={styles.hero}>
          <ImageFieldEditor path="home.heroImage" value={home.heroImage} alt="Arquitetura residencial contemporânea" sizes="100vw" priority imageClassName={styles.heroImage} />
          <div className={styles.heroCaption}>
            <p><InlineEdit path="home.heroKicker" value={home.heroKicker} /></p>
            <h1><InlineEdit path="home.heroTitle" value={home.heroTitle} multiline /></h1>
            <Link href="/projects" className={styles.textLink}><InlineEdit path="home.heroLink" value={home.heroLink} /> <span>↘</span></Link>
          </div>
        </section>

        <section className={styles.statement}>
          <p className={styles.kicker}><InlineEdit path="home.statementKicker" value={home.statementKicker} /></p>
          <div>
            <h2><InlineEdit path="home.statementTitle" value={home.statementTitle} multiline /></h2>
            <p><InlineEdit path="general.bio.0" value={general.bio[0] ?? ''} multiline /></p>
            <Link href="/practice" className={styles.textLink}><InlineEdit path="home.statementLink" value={home.statementLink} /> <span>↘</span></Link>
          </div>
        </section>

        <section className={styles.selected}>
          <div className={styles.sectionHeading}><p><InlineEdit path="home.projectsTitle" value={home.projectsTitle} /></p><Link href="/projects"><InlineEdit path="home.projectsLink" value={home.projectsLink} /> <span>↘</span></Link></div>
          <div className={styles.projectPair}>
            {projects.slice(0, 2).map((project, index) => (
              <Link href={`/projects/${project.slug}`} className={`${styles.project} ${index === 1 ? styles.projectOffset : ''}`} key={project.slug}>
                <div className={styles.projectImage}><Image src={project.images[0]} alt={project.title} fill sizes="(max-width: 768px) 100vw, 45vw" /></div>
                <div className={styles.projectMeta}><span><InlineEdit path={`projects.${portfolio.projects.indexOf(project)}.title`} value={project.title} /></span><span><InlineEdit path={`projects.${portfolio.projects.indexOf(project)}.location`} value={project.location} />, <InlineEdit path={`projects.${portfolio.projects.indexOf(project)}.year`} value={project.year} /></span></div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
