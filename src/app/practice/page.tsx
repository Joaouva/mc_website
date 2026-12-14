import styles from './practice.module.css';
import { getPortfolioData } from '@/lib/portfolio';
import InlineEdit from '@/components/InlineEdit';
import ImageFieldEditor from '@/components/ImageFieldEditor';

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
      <section className={styles.profileSection}>
        {/* Profile Image with decorative halo background */}
        <div className={styles.imageOuterWrapper}>
          <div className={styles.watercolorHalo}></div>
          <div className={styles.imageInnerWrapper}>
            <ImageFieldEditor path="general.profileImage" value={general.profileImage} alt={general.name} imageClassName={styles.profileImage} sizes="(max-width: 768px) 320px, 320px" priority />
          </div>
        </div>

        {/* Biography texts */}
        <div className={styles.bioContent}>
          <p style={{ fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--site-muted)', marginBottom: '-16px' }}>
            About the Architect
          </p>
          <h1 className="serif-title" style={{ fontSize: '3rem', color: 'var(--site-ink)' }}>
            <InlineEdit path="general.name" value={general.name} />
          </h1>
          
          {/* Highlighted core introductory text */}
          <p className={styles.bioHighlight}>
            <InlineEdit path="general.bio.0" value={bioHighlight} multiline />
          </p>

          {/* Core biography body lines */}
          {bioBody.map((paragraph, index) => (
            <p key={index}>
              <InlineEdit path={`general.bio.${index+1}`} value={paragraph} multiline />
            </p>
          ))}
        </div>
      </section>

      {/* 2. Professional Timeline History */}
      <section className={styles.timelineSection}>
        <h2 className="serif-title">Curriculum Vitae</h2>
        
        <div className={styles.timelineGrid}>
          <div className="timeline">
            {/* Timeline Item 1 */}
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <h3 className={styles.timelineTitle}><InlineEdit path="curriculum.0.title" value={portfolio.curriculum[0].title} /></h3>
              <p className={styles.timelinePeriod}><InlineEdit path="curriculum.0.period" value={portfolio.curriculum[0].period} /></p>
              <p className={styles.timelineDesc}>
                <InlineEdit path="curriculum.0.description" value={portfolio.curriculum[0].description} multiline />
              </p>
            </div>

            {/* Timeline Item 2 */}
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <h3 className={styles.timelineTitle}><InlineEdit path="curriculum.1.title" value={portfolio.curriculum[1].title} /></h3>
              <p className={styles.timelinePeriod}><InlineEdit path="curriculum.1.period" value={portfolio.curriculum[1].period} /></p>
              <p className={styles.timelineDesc}>
                <InlineEdit path="curriculum.1.description" value={portfolio.curriculum[1].description} multiline />
              </p>
            </div>

            {/* Timeline Item 3 */}
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <h3 className={styles.timelineTitle}><InlineEdit path="curriculum.2.title" value={portfolio.curriculum[2].title} /></h3>
              <p className={styles.timelinePeriod}><InlineEdit path="curriculum.2.period" value={portfolio.curriculum[2].period} /></p>
              <p className={styles.timelineDesc}>
                <InlineEdit path="curriculum.2.description" value={portfolio.curriculum[2].description} multiline />
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
