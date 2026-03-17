import PortfolioShell from '../components/PortfolioShell';

async function getProfile() {
  try {
    const res = await fetch('http://port-backend-production-4bb5.up.railway.app/api/profile', { cache: 'no-store' });
    if (!res.ok) throw new Error();
    return res.json();
  } catch {
    return {
      name: 'Creative Developer',
      bio: 'Building fast, scalable full-stack applications from database to deployment.',
      title: 'Full Stack Developer',
    };
  }
}

async function getProjects() {
  try {
    const res = await fetch('http://port-backend-production-4bb5.up.railway.app/api/projects', { cache: 'no-store' });
    if (!res.ok) throw new Error();
    return res.json();
  } catch {
    return [
      { id: 1, title: 'Backend API Service', description: 'High-performance REST API.', tech_stack: ['Node.js', 'PostgreSQL'] },
      { id: 2, title: 'Frontend Dashboard', description: 'Real-time analytics dashboard.', tech_stack: ['Next.js', 'TypeScript'] },
    ];
  }
}

async function getSkills() {
  try {
    const res = await fetch('http://port-backend-production-4bb5.up.railway.app/api/skills', { cache: 'no-store' });
    if (!res.ok) throw new Error();
    return res.json();
  } catch {
    return [
      { id: 1, name: 'React / Next.js', category: 'Frontend', proficiency: 92 },
      { id: 2, name: 'Node.js', category: 'Backend', proficiency: 90 },
      { id: 3, name: 'PostgreSQL', category: 'Database', proficiency: 85 },
    ];
  }
}

export default async function Home() {
  const profile = await getProfile();
  const projects = await getProjects();
  const skills = await getSkills();

  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  return (
    <PortfolioShell
      profile={profile}
      projects={projects}
      groupedSkills={groupedSkills}
    />
  );
}
