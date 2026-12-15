import { useEffect, useRef, useState } from 'react';

const DWELL_MS = 400;
const BREAKAWAY_MARGIN_PX = 36;

interface GravityProject {
  id: string;
  index: string;
  title: string;
  status: string;
  shortPitch: string;
  about: string;
  result: string;
  poster?: string;
}

const GRAVITY_PROJECTS: GravityProject[] = [
  {
    id: 'paulam',
    index: '01',
    title: 'PaulaM_Portifolio',
    status: 'Em produção · Vercel',
    shortPitch: 'Portfólio editorial de moda para cliente real',
    about:
      'Construído em React 19, Vite e Tailwind v4 para a designer Paula Miotto. Foco total em leitura limpa, navegação por teclado e abertura rápida no celular.',
    result: 'No ar na Vercel e validado com 138 testes E2E no Chrome DevTools.',
    poster: '/previews/paulam-poster.png',
  },
  {
    id: 'tonebase',
    index: '02',
    title: 'MG Control / Tonebase',
    status: 'Em produção desde 12/2026',
    shortPitch: 'Plataforma web/desktop para pedaleira NUX MG-300',
    about:
      'Monorepo completo com área pública, controle de patches via hardware MIDI e infraestrutura própria em VPS Linux com staging e produção.',
    result: 'Publicado em 12/2026 (atualmente sem usuários ativos) com painel restrito via TOTP.',
    poster: '/previews/tonebase-poster.png',
  },
  {
    id: 'chatbot',
    index: '03',
    title: 'ChatBot-Tarefas',
    status: 'Ambiente local · Sem deploy',
    shortPitch: 'Assistente no WhatsApp para tarefas da faculdade',
    about:
      'API REST em Node.js + Express v5 integrada ao WhatsApp e Google Gemini API com respostas estruturadas salvas em PostgreSQL.',
    result: '5 suítes automatizadas em node --test e integridade transacional no banco.',
  },
  {
    id: 'vivo',
    index: '04',
    title: 'blocoDeNotasVivo',
    status: 'Desktop Electron · ~5 colegas',
    shortPitch: 'Validador pré-SAP criado no balcão da loja',
    about:
      'Aplicativo desktop em Electron para conferir CPF, CEP (ViaCEP), IMEI, ICCID e EID antes do lançamento no SAP, reduzindo retrabalho no atendimento.',
    result: 'Adotado por cerca de 5 colegas na Vivo (CenterCell) e mantido em uso após minha saída.',
  },
];

/* ============================================================================
   PROTOTYPE 4 — "Gravidade Silenciosa" (Cursor Magnético Suave + Dwell de 2s)
   ============================================================================ */

function PrototypeMagneticDwell({ reducedMotion }: { reducedMotion: boolean }) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const ringCircleRef = useRef<SVGCircleElement | null>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [dwellProgress, setDwellProgress] = useState(0);
  const [reaction, setReaction] = useState(
    'Passe o mouse nos cards: o círculo trava no centro com resistência para sair. Clique normal não abre — mantenha 0.4s para entrar.',
  );

  // Physics refs (zero React re-renders per animation frame)
  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const lastPointerTypeRef = useRef<string>('mouse');
  const smoothPosRef = useRef({ x: 0, y: 0 });
  const latchedIdxRef = useRef<number | null>(null);
  const openIdxRef = useRef<number | null>(null);
  const dwellStartRef = useRef<number | null>(null);
  const dwellTriggeredRef = useRef(false);

  useEffect(() => {
    openIdxRef.current = openIdx;
  }, [openIdx]);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let lastTime = 0;
    const CIRCUMFERENCE = 2 * Math.PI * 19; // r = 19

    const tick = (now: number) => {
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const arena = arenaRef.current;
      const cursorEl = cursorElRef.current;

      if (arena && cursorEl) {
        const arenaRect = arena.getBoundingClientRect();
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        let targetX = px;
        let targetY = py;

        // Check if pointer is directly inside any card (immediate capture / switch)
        let directHitIdx: number | null = null;
        if (pointerRef.current.inside) {
          cardRefs.current.forEach((cardEl, idx) => {
            if (!cardEl) return;
            const cr = cardEl.getBoundingClientRect();
            const left = cr.left - arenaRect.left;
            const right = cr.right - arenaRect.left;
            const top = cr.top - arenaRect.top;
            const bottom = cr.bottom - arenaRect.top;
            if (px >= left && px <= right && py >= top && py <= bottom) {
              directHitIdx = idx;
            }
          });
        }

        // Handle latch capture and breakaway resistance
        let latched = latchedIdxRef.current;
        if (!pointerRef.current.inside) {
          latched = null;
        } else if (directHitIdx !== null && directHitIdx !== latched) {
          latched = directHitIdx;
          dwellStartRef.current = null;
          dwellTriggeredRef.current = false;
          setHoveredIdx(latched);
          setDwellProgress(0);
          if (openIdxRef.current !== latched) {
            setReaction(
              `Travado no centro de "${GRAVITY_PROJECTS[latched].title}" — segure 0.4s para abrir ou puxe para soltar.`,
            );
          }
        } else if (latched !== null) {
          const cardEl = cardRefs.current[latched];
          if (cardEl) {
            const cr = cardEl.getBoundingClientRect();
            const left = cr.left - arenaRect.left;
            const right = cr.right - arenaRect.left;
            const top = cr.top - arenaRect.top;
            const bottom = cr.bottom - arenaRect.top;
            const nearestX = Math.max(left, Math.min(px, right));
            const nearestY = Math.max(top, Math.min(py, bottom));
            const distOutside = Math.hypot(px - nearestX, py - nearestY);

            // Only break free once pulled past BREAKAWAY_MARGIN_PX outside the card
            if (distOutside > BREAKAWAY_MARGIN_PX) {
              const prevIdx = latched;
              latched = null;
              dwellStartRef.current = null;
              dwellTriggeredRef.current = false;
              cardEl.style.transform = '';
              setHoveredIdx(null);
              setDwellProgress(0);
              if (openIdxRef.current !== prevIdx) {
                setReaction('Soltou da atração antes de 0.4s — livre para o próximo card.');
              }
            }
          }
        }
        latchedIdxRef.current = latched;

        // Reset non-latched cards
        cardRefs.current.forEach((cardEl, idx) => {
          if (cardEl && idx !== latched) {
            cardEl.style.transform = '';
          }
        });

        if (pointerRef.current.inside && latched !== null) {
          const cardEl = cardRefs.current[latched];
          if (cardEl) {
            const cr = cardEl.getBoundingClientRect();
            const cardCx = cr.left - arenaRect.left + cr.width * 0.5;
            const cardCy = cr.top - arenaRect.top + cr.height * 0.5;

            // Circle stays locked near card center with elastic tug resistance (max 14px stretch)
            const dx = px - cardCx;
            const dy = py - cardCy;
            const stretchDist = Math.hypot(dx, dy);
            const maxStretch = 14;
            const elastic = stretchDist > 0 ? Math.min(maxStretch, stretchDist * 0.14) : 0;
            const ux = stretchDist > 0 ? dx / stretchDist : 0;
            const uy = stretchDist > 0 ? dy / stretchDist : 0;

            targetX = cardCx + ux * elastic;
            targetY = cardCy + uy * elastic;

            // Card subtly resists and leans toward the tug (max 6px)
            const cardPull = stretchDist > 0 ? Math.min(6, stretchDist * 0.045) : 0;
            cardEl.style.transform = `translate3d(${(ux * cardPull).toFixed(2)}px, ${(uy * cardPull).toFixed(2)}px, 0)`;
          }
        } else if (pointerRef.current.inside) {
          // Gentle proximity attraction when approaching a card (up to 90px)
          let closestDist = 90;
          let closestCx = targetX;
          let closestCy = targetY;

          cardRefs.current.forEach((cardEl) => {
            if (!cardEl) return;
            const cr = cardEl.getBoundingClientRect();
            const cx = cr.left - arenaRect.left + cr.width * 0.5;
            const cy = cr.top - arenaRect.top + cr.height * 0.5;
            const nearestX = Math.max(cr.left - arenaRect.left, Math.min(px, cr.right - arenaRect.left));
            const nearestY = Math.max(cr.top - arenaRect.top, Math.min(py, cr.bottom - arenaRect.top));
            const dist = Math.hypot(px - nearestX, py - nearestY);
            if (dist < closestDist) {
              closestDist = dist;
              closestCx = cx;
              closestCy = cy;
            }
          });

          if (closestDist < 90) {
            const factor = (1 - closestDist / 90) * 0.28;
            targetX = px + (closestCx - px) * factor;
            targetY = py + (closestCy - py) * factor;
          }
        }

        // Smooth frame-rate-independent glide (snappier when latching/releasing)
        const stiffness = latched !== null ? 14 : 11;
        const alpha = 1 - Math.exp(-dt * stiffness);
        smoothPosRef.current.x += (targetX - smoothPosRef.current.x) * alpha;
        smoothPosRef.current.y += (targetY - smoothPosRef.current.y) * alpha;

        const scale = latched !== null ? 1.24 : 1;
        cursorEl.style.opacity = pointerRef.current.inside ? '1' : '0';
        cursorEl.style.transform = `translate3d(${smoothPosRef.current.x.toFixed(1)}px, ${smoothPosRef.current.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;

        // 0.8-second dwell timer while latched to a card
        if (latched !== null && openIdxRef.current !== latched) {
          if (dwellStartRef.current === null) {
            dwellStartRef.current = now;
            dwellTriggeredRef.current = false;
          }
          const elapsed = now - dwellStartRef.current;
          const pct = Math.min(1, elapsed / DWELL_MS);
          if (ringCircleRef.current) {
            ringCircleRef.current.style.strokeDashoffset = `${(CIRCUMFERENCE * (1 - pct)).toFixed(2)}`;
          }
          setDwellProgress(pct);

          if (pct >= 1 && !dwellTriggeredRef.current) {
            dwellTriggeredRef.current = true;
            setOpenIdx(latched);
            setReaction(
              `0.4s em "${GRAVITY_PROJECTS[latched].title}" — "Sobre" aberto automaticamente.`,
            );
          }
        } else {
          dwellStartRef.current = null;
          dwellTriggeredRef.current = false;
          if (ringCircleRef.current) {
            ringCircleRef.current.style.strokeDashoffset = `${CIRCUMFERENCE}`;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const handleArenaMove = (event: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType || 'mouse';
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!pointerRef.current.inside) {
      smoothPosRef.current = { x, y };
    }
    pointerRef.current = { x, y, inside: true };
  };

  const handleArenaLeave = () => {
    pointerRef.current.inside = false;
    latchedIdxRef.current = null;
    dwellStartRef.current = null;
    setHoveredIdx(null);
    setDwellProgress(0);
    cardRefs.current.forEach((el) => {
      if (el) el.style.transform = '';
    });
  };

  const activeProject = openIdx !== null ? GRAVITY_PROJECTS[openIdx] : null;

  return (
    <div className="space-y-4">
      <div
        ref={arenaRef}
        onPointerMove={handleArenaMove}
        onPointerLeave={handleArenaLeave}
        className="relative overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-5 sm:p-6"
      >
        {/* Subtle Magnetic Cursor Follower + 2s Dwell Ring */}
        {!reducedMotion && (
          <div
            ref={cursorElRef}
            aria-hidden="true"
            style={{ opacity: 0, transition: 'opacity 180ms ease' }}
            className="pointer-events-none absolute top-0 left-0 z-30 hidden h-11 w-11 items-center justify-center sm:flex"
          >
            <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
              <circle
                cx="22"
                cy="22"
                r="19"
                fill="none"
                stroke="rgba(134, 168, 137, 0.28)"
                strokeWidth="1.25"
              />
              <circle
                ref={ringCircleRef}
                cx="22"
                cy="22"
                r="19"
                fill="none"
                stroke="#86a889"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 19}
                strokeDashoffset={2 * Math.PI * 19}
              />
            </svg>
            <span className="absolute h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          </div>
        )}

        {/* 4 Project Cards Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GRAVITY_PROJECTS.map((project, idx) => {
            const isHovered = hoveredIdx === idx;
            const isOpen = openIdx === idx;
            return (
              <button
                key={project.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                aria-expanded={isOpen}
                onPointerDown={(event) => {
                  lastPointerTypeRef.current = event.pointerType || 'mouse';
                }}
                onClick={(event) => {
                  // Mouse click is disabled so the 0.4s dwell gesture is the real entry;
                  // keyboard (detail === 0) and touch taps still work accessibly.
                  if (event.detail > 0 && lastPointerTypeRef.current === 'mouse') {
                    setReaction(
                      `Clique ignorado em "${project.title}" — mantenha o cursor parado 0.4s para entrar.`,
                    );
                    return;
                  }
                  setOpenIdx(idx);
                  setDwellProgress(0);
                  setReaction(`"${project.title}" aberto.`);
                }}
                className={`relative flex min-h-[112px] cursor-pointer flex-col justify-between overflow-hidden rounded-md border p-4 text-left transition-[border-color,background-color] duration-200 ${
                  isOpen
                    ? 'border-[var(--accent)] bg-[var(--bg-surface)]'
                    : isHovered
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]/80'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                }`}
              >
                {/* Hairline 2s dwell progress indicator along top edge */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-[var(--accent)]"
                  style={{
                    transform: `scaleX(${isOpen ? 1 : isHovered ? dwellProgress : 0})`,
                    transition: isHovered ? 'none' : 'transform 200ms ease-out',
                  }}
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums font-mono text-[11px] text-[var(--accent)]">
                    {project.index}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {isOpen
                      ? 'Aberto'
                      : isHovered && dwellProgress > 0
                        ? `${(dwellProgress * 0.4).toFixed(1)}s / 0.4s`
                        : 'Segure 0.4s'}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="font-display text-lg text-[var(--text-primary)]">
                    {project.title}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--text-muted)]">
                    {project.status}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Smoothly revealed "Sobre o Projeto" drawer */}
        <div
          className={`mt-5 overflow-hidden rounded-md border transition-all duration-300 ${
            activeProject
              ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 opacity-100'
              : 'border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 p-5 opacity-80'
          }`}
        >
          {activeProject ? (
            <div key={activeProject.id} className="project-preview-crossfade grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className={activeProject.poster ? 'md:col-span-7' : 'md:col-span-12'}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                    Sobre · {activeProject.index} {activeProject.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenIdx(null);
                      setReaction('Resumo fechado. Pouse 0.4s em outro card para abrir.');
                    }}
                    className="min-h-[36px] cursor-pointer rounded border border-[var(--border-hairline)] px-2.5 font-mono text-[10px] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    Fechar
                  </button>
                </div>
                <h4 className="font-display mt-2 text-2xl text-[var(--text-primary)]">
                  {activeProject.shortPitch}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeProject.about}
                </p>
                <p className="mt-3 border-t border-[var(--border-hairline)] pt-3 font-mono text-xs text-[var(--text-primary)]">
                  Resultado real: <span className="text-[var(--text-secondary)]">{activeProject.result}</span>
                </p>
              </div>

              {activeProject.poster && (
                <div className="md:col-span-5">
                  <img
                    src={activeProject.poster}
                    alt={`Preview de ${activeProject.title}`}
                    className="h-44 w-full rounded-sm border border-[var(--border-hairline)] object-cover object-top"
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="font-mono text-xs text-[var(--text-muted)]">
              Nenhum projeto aberto ainda — mantenha o cursor por 0.4s sobre qualquer card acima para abrir o &quot;Sobre&quot;.
            </p>
          )}
        </div>
      </div>

      <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-secondary)]">
        → {reaction}
      </p>
    </div>
  );
}

/* ============================================================================
   PROTOTYPE 1 — "A Aba de Arquivo" (Puxar / Descascar Folhas com Mola)
   ============================================================================ */

interface SheetCard {
  id: string;
  index: string;
  title: string;
  tag: string;
  note: string;
  poster?: string;
}

const SHEET_CARDS: SheetCard[] = [
  {
    id: 'paulam',
    index: '01',
    title: 'PaulaM_Portifolio',
    tag: 'Em produção · Vercel',
    note: 'Site real de moda, testado 138 vezes antes de ir ao ar.',
    poster: '/previews/paulam-poster.png',
  },
  {
    id: 'tonebase',
    index: '02',
    title: 'MG Control / Tonebase',
    tag: 'Em produção desde 12/2026',
    note: 'Plataforma para pedaleira de guitarra — área pública ao vivo.',
    poster: '/previews/tonebase-poster.png',
  },
  {
    id: 'vivo',
    index: '03',
    title: 'blocoDeNotasVivo',
    tag: 'Desktop · ~5 colegas',
    note: 'Nasceu para evitar erro de digitação no balcão da loja.',
  },
];

function PrototypeSheetPull({ reducedMotion }: { reducedMotion: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [reaction, setReaction] = useState(
    'Puxe a aba para cima como se virasse uma folha de prancheta (ou use os botões).',
  );
  const startYRef = useRef(0);
  const pullRef = useRef(0);

  const current = SHEET_CARDS[activeIdx];
  const next = SHEET_CARDS[(activeIdx + 1) % SHEET_CARDS.length];

  const advance = (source: 'drag' | 'button') => {
    setActiveIdx((prev) => (prev + 1) % SHEET_CARDS.length);
    setDragY(0);
    setReaction(
      source === 'drag'
        ? 'Pronto — folha virada. Se quiser abrir o projeto inteiro, basta puxar até o topo ou clicar em "Ver".'
        : 'Virado pelo teclado/clique. O gesto nunca é obrigatório.',
    );
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    startYRef.current = event.clientY;
    pullRef.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging) return;
    const rawDelta = event.clientY - startYRef.current; // negative when pulling up
    const clamped = Math.max(-180, Math.min(28, rawDelta));
    pullRef.current = clamped;
    setDragY(clamped);

    if (clamped < -95) {
      setReaction('Solta agora que ela encaixa na próxima ficha.');
    } else if (clamped < -35) {
      setReaction('Quase lá — puxa mais um pouco.');
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (pullRef.current < -95) {
      advance('drag');
    } else {
      setDragY(0);
      setReaction(
        pullRef.current < -15
          ? 'Puxou timidamente e soltou — ela voltou para o lugar. Tenta puxar até passar da metade.'
          : 'Clique rápido também vale: use o botão ao lado ou arraste a aba para cima.',
      );
    }
  };

  const progress = Math.min(1, Math.max(0, -dragY / 130));
  const rotation = reducedMotion ? 0 : (dragY / 180) * 3.5;

  return (
    <div className="space-y-4">
      <div className="relative h-[320px] overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-4">
        {/* Next sheet waiting underneath */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-6 bottom-4 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
          style={{
            transform: reducedMotion
              ? undefined
              : `scale(${0.95 + progress * 0.05}) translate3d(0, ${(1 - progress) * 14}px, 0)`,
            opacity: 0.45 + progress * 0.55,
            transition: isDragging ? 'none' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease',
          }}
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
            Próxima folha · {next.index}
          </span>
          <h4 className="font-display mt-1 text-2xl text-[var(--text-primary)]">{next.title}</h4>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{next.note}</p>
        </div>

        {/* Active draggable sheet */}
        <div
          className="relative z-10 flex h-full flex-col justify-between rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-lg"
          style={{
            transform: reducedMotion
              ? undefined
              : `translate3d(0, ${dragY}px, 0) rotate(${rotation}deg)`,
            transition: isDragging
              ? 'none'
              : 'transform 460ms cubic-bezier(0.22, 1.28, 0.36, 1)',
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] text-[var(--accent)]">
                {current.index} · {current.tag}
              </span>
              <h4 className="font-display mt-1 text-2xl text-[var(--text-primary)]">
                {current.title}
              </h4>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{current.note}</p>
            </div>

            {current.poster && (
              <img
                src={current.poster}
                alt={`Preview de ${current.title}`}
                className="hidden h-24 w-40 rounded-sm border border-[var(--border-hairline)] object-cover object-top sm:block"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
            <button
              type="button"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="inline-flex min-h-[44px] cursor-grab items-center gap-2 rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/12 px-4 py-2 font-mono text-xs text-[var(--accent)] active:cursor-grabbing"
            >
              <span>↑ Puxe esta aba para cima</span>
            </button>

            <button
              type="button"
              onClick={() => advance('button')}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-[var(--border-strong)] px-3.5 py-2 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Próxima folha (teclado/clique)
            </button>
          </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-secondary)]">
        → {reaction}
      </p>
    </div>
  );
}

/* ============================================================================
   PROTOTYPE 2 — "O Carimbo / Peça de Mesa" (Arrastar e Soltar com Inércia)
   ============================================================================ */

function PrototypeDeskStamp({ reducedMotion }: { reducedMotion: boolean }) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const zoneNextRef = useRef<HTMLDivElement | null>(null);
  const zoneProjectRef = useRef<HTMLDivElement | null>(null);

  const [pos, setPos] = useState({ x: 0, y: 0, rot: 0 });
  const [dragging, setDragging] = useState(false);
  const [stampedZone, setStampedZone] = useState<'none' | 'next' | 'project'>('none');
  const [reaction, setReaction] = useState(
    'Pegue a ficha "PH" e solte em uma das duas zonas abaixo — sinta o peso ao arrastar.',
  );

  const originRef = useRef({ x: 0, y: 0, lastX: 0 });

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    originRef.current = { x: event.clientX, y: event.clientY, lastX: event.clientX };
    setDragging(true);
    setReaction('Leve até "Avançar seção" ou "Inspecionar PaulaM" e solte.');
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    const dx = event.clientX - originRef.current.x;
    const dy = event.clientY - originRef.current.y;
    const vx = event.clientX - originRef.current.lastX;
    originRef.current.lastX = event.clientX;
    const tilt = reducedMotion ? 0 : Math.max(-14, Math.min(14, vx * 1.1));
    setPos({ x: dx, y: dy, rot: tilt });
  };

  const checkHit = (clientX: number, clientY: number, el: HTMLElement | null) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    setDragging(false);

    if (checkHit(event.clientX, event.clientY, zoneNextRef.current)) {
      setStampedZone('next');
      setReaction('Carimbado em "Próxima seção". No site real, isso desliza suavemente para o próximo bloco.');
    } else if (checkHit(event.clientX, event.clientY, zoneProjectRef.current)) {
      setStampedZone('project');
      setReaction('Carimbado em "PaulaM_Portifolio". No site real, isso dispara o zoom FLIP em tela cheia.');
    } else {
      setStampedZone('none');
      setReaction('Soltou no meio da mesa — a peça voltou sozinha para o suporte.');
    }
    setPos({ x: 0, y: 0, rot: 0 });
  };

  return (
    <div className="space-y-4">
      <div
        ref={arenaRef}
        className="relative flex min-h-[320px] flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] p-5"
      >
        {/* Top resting dock with draggable token */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md border border-dashed border-[var(--border-strong)] p-1.5">
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  touchAction: 'none',
                  transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg)`,
                  transition: dragging
                    ? 'none'
                    : 'transform 520ms cubic-bezier(0.22, 1.35, 0.36, 1)',
                }}
                className="relative z-20 inline-flex min-h-[48px] min-w-[132px] cursor-grab items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 font-mono text-xs font-semibold text-[#0e0f0e] shadow-md active:cursor-grabbing"
              >
                <span>●</span>
                <span>PH · ARRASTE</span>
              </button>
            </div>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Suporte da peça
            </span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setStampedZone('next');
                setReaction('Ativado por teclado/clique em "Próxima seção".');
              }}
              className="min-h-[44px] cursor-pointer rounded-md border border-[var(--border-hairline)] px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Simular soltar (Seção)
            </button>
            <button
              type="button"
              onClick={() => {
                setStampedZone('project');
                setReaction('Ativado por teclado/clique em "Inspecionar PaulaM".');
              }}
              className="min-h-[44px] cursor-pointer rounded-md border border-[var(--border-hairline)] px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Simular soltar (Projeto)
            </button>
          </div>
        </div>

        {/* Two drop targets */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            ref={zoneNextRef}
            className={`rounded-md border border-dashed p-5 transition-colors ${
              stampedZone === 'next'
                ? 'border-[var(--accent)] bg-[var(--accent)]/12'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Zona de transição
            </span>
            <p className="font-display mt-1 text-xl text-[var(--text-primary)]">
              Avançar para 02 · Sobre
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--accent)]">
              {stampedZone === 'next' ? '✓ Carimbado — avançando...' : 'Solte a peça aqui'}
            </p>
          </div>

          <div
            ref={zoneProjectRef}
            className={`rounded-md border border-dashed p-5 transition-colors ${
              stampedZone === 'project'
                ? 'border-[var(--accent)] bg-[var(--accent)]/12'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Zona de projeto
            </span>
            <p className="font-display mt-1 text-xl text-[var(--text-primary)]">
              Inspecionar PaulaM_Portifolio
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--accent)]">
              {stampedZone === 'project'
                ? '✓ Carimbado — zoom em tela cheia pronto'
                : 'Solte a peça aqui'}
            </p>
          </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-secondary)]">
        → {reaction}
      </p>
    </div>
  );
}

/* ============================================================================
   PROTOTYPE 3 — "A Régua de Bastidores" (Deslizador Físico + Cortina Clip-Path)
   ============================================================================ */

function PrototypeRevealRuler({ reducedMotion }: { reducedMotion: boolean }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [percent, setPercent] = useState(28);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setPercent(Math.round(ratio * 100));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    // Gentle physical detents near edges
    setPercent((prev) => (prev < 12 ? 0 : prev > 88 ? 100 : prev));
  };

  const statusText =
    percent <= 15
      ? 'Lado A (Site publicado): o que o cliente vê pronto no ar.'
      : percent >= 85
        ? 'Lado B (Bastidores em português claro): o que um recrutador precisa saber em 5 segundos.'
        : `Régua em ${percent}% — deslize para comparar o resultado visual com os bastidores reais.`;

  return (
    <div className="space-y-4">
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        className="relative h-[320px] cursor-ew-resize overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-recessed)] select-none"
      >
        {/* Base Layer: Real Public Poster */}
        <img
          src="/previews/paulam-poster.png"
          alt="Preview real de PaulaM_Portifolio"
          draggable={false}
          className="h-full w-full object-cover object-top"
        />

        {/* Overlay Layer: Human-friendly HR Backstage clipped by ruler position */}
        <div
          className="absolute inset-0 flex flex-col justify-between bg-[#0e0f0e]/95 p-6"
          style={{
            clipPath: `inset(0 ${100 - percent}% 0 0)`,
            transition: dragging || reducedMotion ? 'none' : 'clip-path 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
            Bastidores sem jargão · PaulaM_Portifolio
          </span>
          <div className="max-w-lg space-y-2">
            <h4 className="font-display text-2xl text-[var(--text-primary)]">
              Feito para uma cliente real de moda — e testado 138 vezes antes de publicar.
            </h4>
            <p className="text-sm text-[var(--text-secondary)]">
              Em vez de só entregar um layout bonito, garanti que o site abre rápido no celular,
              funciona no teclado e não quebra quando a cliente apresenta o portfólio.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            React 19 · Vercel · 138 testes E2E
          </span>
        </div>

        {/* Physical Ruler Hairline + Handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Régua de comparação entre site real e bastidores"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              setPercent((p) => Math.min(100, p + 10));
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              setPercent((p) => Math.max(0, p - 10));
            } else if (event.key === 'Home') {
              event.preventDefault();
              setPercent(0);
            } else if (event.key === 'End') {
              event.preventDefault();
              setPercent(100);
            }
          }}
          style={{
            left: `${percent}%`,
            transition: dragging || reducedMotion ? 'none' : 'left 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="absolute inset-y-0 z-20 -ml-px w-[2px] bg-[var(--accent)] focus:outline-none"
        >
          <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--accent)] bg-[#0e0f0e] font-mono text-xs text-[var(--accent)] shadow-md">
            ↔
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-secondary)]">
          → {statusText}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPercent(0)}
            className="min-h-[40px] cursor-pointer rounded-md border border-[var(--border-hairline)] px-3 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)]"
          >
            0% Site
          </button>
          <button
            type="button"
            onClick={() => setPercent(100)}
            className="min-h-[40px] cursor-pointer rounded-md border border-[var(--border-hairline)] px-3 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)]"
          >
            100% Bastidores
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   ISOLATED LAB PAGE (/lab-gestos or ?lab=gestos)
   ============================================================================ */

export default function GestureLabPage() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#0e0f0e]/95 px-4 py-3 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
              Etapa 1 · Laboratório Isolado de Gestos
            </span>
            <h1 className="font-display text-xl text-[var(--text-primary)]">
              4 Protótipos Táteis para Teste Direto
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border-hairline)] px-3 font-mono text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
              />
              <span>Simular reduced-motion</span>
            </label>
            <a
              href="/"
              className="inline-flex min-h-[40px] items-center rounded-md border border-[var(--border-strong)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              ← Voltar ao portfólio
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] space-y-14 px-4 py-12 sm:px-8">
        <section className="space-y-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              Conceito 04 · Sua Proposta · Trava Magnética + Dwell de 0.4s
            </span>
            <h2 className="font-display mt-1 text-3xl text-[var(--text-primary)]">
              Círculo Travado no Centro + Resistência para Soltar (0.4s)
            </h2>
          </div>
          <PrototypeMagneticDwell reducedMotion={reducedMotion} />
        </section>

        <section className="space-y-4 border-t border-[var(--border-hairline)] pt-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              Conceito 01 · Metáfora de Prancheta / Dossiê
            </span>
            <h2 className="font-display mt-1 text-3xl text-[var(--text-primary)]">
              A Aba de Arquivo (Puxar para folhear)
            </h2>
          </div>
          <PrototypeSheetPull reducedMotion={reducedMotion} />
        </section>

        <section className="space-y-4 border-t border-[var(--border-hairline)] pt-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              Conceito 02 · Objeto Persistente com Peso
            </span>
            <h2 className="font-display mt-1 text-3xl text-[var(--text-primary)]">
              A Peça / Carimbo de Mesa (Arrastar e soltar)
            </h2>
          </div>
          <PrototypeDeskStamp reducedMotion={reducedMotion} />
        </section>

        <section className="space-y-4 border-t border-[var(--border-hairline)] pt-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              Conceito 03 · Calibrador / Camada Humana
            </span>
            <h2 className="font-display mt-1 text-3xl text-[var(--text-primary)]">
              A Régua de Bastidores (Deslizar para revelar)
            </h2>
          </div>
          <PrototypeRevealRuler reducedMotion={reducedMotion} />
        </section>
      </main>
    </div>
  );
}
