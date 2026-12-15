import styles from './team.module.css';
import { getPortfolioData } from '@/lib/portfolio';
import { TeamMember } from '@/data/types';
import PortfolioImage from '@/components/PortfolioImage';
import SectionEditor from '@/components/SectionEditor';

export const metadata = {
  title: 'Team',
  description: 'Meet the team behind MCA - Manuel Cruchinho Arquitectos, past and present.'
};

export default async function TeamPage() {
  const { team } = await getPortfolioData();

  return (
    <div className={styles.container}>
      <div className="container">
        {/* Title block */}
        <div className={`${styles.titleBlock} animate-slide-up`}>
          <p>Manuel Cruchinho Arquitectos</p>
          <h1 className="serif-title">The Team</h1>
        </div>

        {/* Team Grid */}
        <SectionEditor id="team" allowTeamMembers floatingActions fields={team.flatMap((member, index) => [
          { path: `team.${index}.name`, label: `Member ${index + 1} name`, value: member.name },
          { path: `team.${index}.role`, label: `Member ${index + 1} role`, value: member.role },
          { path: `team.${index}.bio`, label: `Member ${index + 1} biography`, value: member.bio, type: 'multiline' as const },
          { path: `team.${index}.photo`, label: `Member ${index + 1} photo`, value: member.photo, type: 'image' as const },
          { path: `team.${index}.active`, label: `Member ${index + 1} active`, value: member.active, type: 'boolean' as const },
        ])}>
        <div className={styles.grid}>
          {team.map((member: TeamMember) => (
            <div key={member.slug} className={styles.card}>
              <div className={styles.imageOuterWrapper}>
                <div className={styles.imageInnerWrapper}>
                  <PortfolioImage value={member.photo} alt={member.name} imageClassName={`${styles.photo} ${!member.active ? styles.photoInactive : ''}`} sizes="(max-width: 768px) 200px, 220px" />
                </div>
              </div>

              <h3 className={styles.name}>{member.name}</h3>
              <p className={`${styles.role} ${!member.active ? styles.roleInactive : ''}`}>{member.role}</p>
              <p className={styles.bio}>{member.bio}</p>
              {!member.active && (
                <span className={styles.formerBadge}>Ex-Colaborador</span>
              )}
            </div>
          ))}
        </div>
        </SectionEditor>
      </div>
    </div>
  );
}
