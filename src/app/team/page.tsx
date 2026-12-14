import styles from './team.module.css';
import { getPortfolioData } from '@/lib/portfolio';
import { TeamMember } from '@/data/types';
import TeamMemberEditor from '@/components/TeamMemberEditor';
import ImageFieldEditor from '@/components/ImageFieldEditor';

export const metadata = {
  title: 'Team',
  description: 'Meet the team behind MCA - Manuel Cruchinho Arquitectos, past and present.'
};

export default async function TeamPage() {
  const { team } = await getPortfolioData();

  return (
    <div className={`${styles.container} animate-slide-up`}>
      <div className="container">
        {/* Title block */}
        <div className={styles.titleBlock}>
          <p>Manuel Cruchinho Arquitectos</p>
          <h1 className="serif-title">The Team</h1>
        </div>

        {/* Team Grid */}
        <div className={styles.grid}>
          {team.map((member: TeamMember) => (
            <div key={member.slug} className={styles.card}>
              <div className={styles.imageOuterWrapper}>
                <div className={styles.imageInnerWrapper}>
                  <ImageFieldEditor path={`team.${team.indexOf(member)}.photo`} value={member.photo} alt={member.name} imageClassName={`${styles.photo} ${!member.active ? styles.photoInactive : ''}`} sizes="(max-width: 768px) 200px, 220px" />
                </div>
              </div>

              <TeamMemberEditor member={member} index={team.indexOf(member)} nameClass={styles.name} roleClass={`${styles.role} ${!member.active ? styles.roleInactive : ''}`} bioClass={styles.bio} />
              {!member.active && (
                <span className={styles.formerBadge}>Ex-Colaborador</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
