import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { DemoStageSection } from './components/DemoStageSection';
import { ExperienceSection } from './components/ExperienceSection';
import { HeroSection } from './components/HeroSection';
import { PlatformHeader } from './components/PlatformHeader';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { TechConstellationSection } from './components/TechConstellationSection';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { LocaleProvider } from './i18n/LocaleContext';

export function App() {
  useSmoothScroll();

  return (
    <LocaleProvider>
      <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <ScrollProgressBar />
        <PlatformHeader />

        <main>
          {/* Hero / Apresentação do profissional */}
          <HeroSection />

          {/* Sobre mim */}
          <AboutSection />

          {/* Competências e tecnologias */}
          <TechConstellationSection />

          {/* Projetos reais */}
          <ProjectsSection />

          {/* Desenvolvimento assistido por IA (meio da jornada narrativa) */}
          <DemoStageSection />

          {/* Experiência profissional e formação */}
          <ExperienceSection />

          {/* Contato */}
          <ContactSection />
        </main>
      </div>
    </LocaleProvider>
  );
}

export default App;
