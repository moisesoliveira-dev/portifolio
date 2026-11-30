import type { Metadata } from 'next';
import { Contact } from '@/components/Contact';
import { Header } from '@/components/Header';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Cursor } from '@/components/motion/Cursor';
import { Preloader } from '@/components/motion/Preloader';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { getProfile } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: { default: `${profile.name} — ${profile.role}`, template: `%s — ${profile.name}` },
    description: profile.shortBio,
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  return (
    <SmoothScroll>
      <noscript>
        <style>{'.preloader,.wipe{display:none}'}</style>
      </noscript>
      <Preloader />
      <Cursor />
      <Header name={profile.name} links={profile.links} hasTimeline={profile.experiences.length > 0} />
      {children}
      <Contact profile={profile} />
      <ChatWidget ownerName={profile.name} />
      <div className="grain" aria-hidden />
    </SmoothScroll>
  );
}
