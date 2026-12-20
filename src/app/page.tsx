import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { GallerySection } from '@/components/sections/GallerySection';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { WalkingPenguin } from '@/components/ui/WalkingPenguin';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <GallerySection />
      <ProcessSection />
      <ContactSection />
      <WalkingPenguin />
    </>
  );
}
