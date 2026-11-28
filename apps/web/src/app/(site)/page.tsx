import { About } from '@/components/home/About';
import { FeaturedStack } from '@/components/home/FeaturedStack';
import { Hero } from '@/components/home/Hero';
import { ProjectIndex } from '@/components/home/ProjectIndex';
import { Skills } from '@/components/home/Skills';
import { Timeline } from '@/components/home/Timeline';
import { getProfile, getProjects } from '@/lib/server-api';

export default async function HomePage() {
  const [profile, projects] = await Promise.all([getProfile(), getProjects()]);

  return (
    <main>
      <Hero profile={profile} />
      <About profile={profile} />
      <FeaturedStack projects={projects.filter((project) => project.featured)} />
      <Skills skills={profile.skills} />
      <ProjectIndex projects={projects} />
      <Timeline experiences={profile.experiences} />
    </main>
  );
}
