import styles from './practice.module.css';
import { getPortfolioData } from '@/lib/portfolio';
import PortfolioImage from '@/components/PortfolioImage';
import SectionEditor, { SectionEditControl } from '@/components/SectionEditor';

export const metadata = {
  title: 'About',
  description: 'Learn about Manuel Cruchinho (MCA), his training at IST, his extensive background at SalaSul, and his architectural principles.'
};

export default async function PracticePage() {
  const portfolio = await getPortfolioData();
  const { general } = portfolio;

  // Segment bio array blocks: first block for highlight, next blocks for details
  const bioHighlight = general.bio[0];
  const bioBody = general.bio.slice(1);

  return (
    <div className={`${styles.container} container animate-slide-up`}>
      {/* 1. Profile section */}
      <SectionEditor id="practice-profile" inlineControl fields={[
        { path: 'general.name', label: 'Name', value: general.name },
        { path: 'general.profileImage', label: 'Profile image', value: general.profileImage, type: 'image' },
        ...general.bio.map((value, index) => ({ path: `general.bio.${index}`, label: `Biography ${index + 1}`, value, type: 'multiline' as const })),
      ]}>
      <section className={styles.profileSection}>
        {/* Profile Image with decorative halo background */}
        <div className={styles.imageOuterWrapper}>
          <div className={styles.watercolorHalo}></div>
          <div className={styles.imageInnerWrapper}>
            <PortfolioImage value={general.profileImage} alt={general.name} imageClassName={styles.profileImage} sizes="(max-width: 768px) 320px, 320px" priority />
          </div>
        </div>

        {/* Biography texts */}
        <div className={styles.bioContent}>
          <p style={{ fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--site-muted)', marginBottom: '-16px' }}>
            About the Architect
          </p>
          <div className={styles.headingRow}>
            <h1 className="serif-title" style={{ fontSize: '3rem', color: 'var(--site-ink)' }}>{general.name}</h1>
            <SectionEditControl />
          </div>
          
          {/* Highlighted core introductory text */}
          <p className={styles.bioHighlight}>
            {bioHighlight}
          </p>

          {/* Core biography body lines */}
          {bioBody.map((paragraph, index) => (
            <p key={index}>
              {paragraph}
            </p>
          ))}
        </div>
      </section>
      </SectionEditor>

      {/* 2. Professional Timeline History */}
      <SectionEditor id="curriculum" inlineControl fields={portfolio.curriculum.flatMap((item, index) => [
        { path: `curriculum.${index}.title`, label: `Entry ${index + 1} title`, value: item.title },
        { path: `curriculum.${index}.period`, label: `Entry ${index + 1} period`, value: item.period },
        { path: `curriculum.${index}.description`, label: `Entry ${index + 1} description`, value: item.description, type: 'multiline' as const },
      ])}>
      <section className={styles.timelineSection}>
        <div className={styles.headingRow}><h2 className="serif-title">Curriculum Vitae</h2><SectionEditControl /></div>
        
        <div className={styles.timelineGrid}>
          <div className="timeline">
            {/* Timeline Item 1 */}
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <h3 className={styles.timelineTitle}>{portfolio.curriculum[0].title}</h3>
              <p className={styles.timelinePeriod}>{portfolio.curriculum[0].period}</p>
              <p className={styles.timelineDesc}>
                {portfolio.curriculum[0].description}
              </p>
            </div>

            {/* Timeline Item 2 */}
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <h3 className={styles.timelineTitle}>{portfolio.curriculum[1].title}</h3>
              <p className={styles.timelinePeriod}>{portfolio.curriculum[1].period}</p>
              <p className={styles.timelineDesc}>
                {portfolio.curriculum[1].description}
              </p>
            </div>

            {/* Timeline Item 3 */}
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <h3 className={styles.timelineTitle}>{portfolio.curriculum[2].title}</h3>
              <p className={styles.timelinePeriod}>{portfolio.curriculum[2].period}</p>
              <p className={styles.timelineDesc}>
                {portfolio.curriculum[2].description}
              </p>
            </div>
          </div>
        </div>
      </section>
      </SectionEditor>
    </div>
  );
}
