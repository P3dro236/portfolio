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
          {/* 01 · Hero / Apresentação do profissional */}
          <HeroSection />

          {/* 02 · Sobre mim */}
          <AboutSection />

          {/* 03 · Competências e tecnologias */}
          <TechConstellationSection />

          {/* 04 · Projetos reais */}
          <ProjectsSection />

          {/* 05 · Desenvolvimento assistido por IA (meio da jornada narrativa) */}
          <DemoStageSection />

          {/* 06 · Experiência profissional e formação */}
          <ExperienceSection />

          {/* 07 · Contato (inversão de polaridade editorial) */}
          <ContactSection />
        </main>
      </div>
    </LocaleProvider>
  );
}

export default App;
