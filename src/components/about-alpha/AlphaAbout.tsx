import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import CardGroup from './CardGroup';
import {
  BURN_MS,
  colorUrl,
  depthUrl,
  FONT_LOADS,
  FRAME_COUNT,
  INTRO_AT_MS,
  LOADER_TIMEOUT_MS,
  MIN_LOADER_MS,
  PHONE_STATION_DRIFT,
  POINTER_SMOOTHING,
  RING,
  SCROLL_SMOOTHING,
  SWAY,
  VH_PER_WEIGHT,
  VH_PER_WEIGHT_PHONE,
} from './config';
import type { ArticleSummary } from '../site/articleCards';
import { buildChapters, cardCount } from './content';
import CopyState from './CopyState';
import Cursor from './Cursor';
import Header from './Header';
import { BurnRenderer } from './lib/burnRenderer';
import { DepthRenderer } from './lib/depthRenderer';
import { updateGlass } from './lib/glassBlur';
import {
  buildStationCurve,
  buildTimeline,
  clamp,
  damp,
  easeInOutCubic,
  invLerp,
  lerp,
  stateStyle,
} from './lib/motion';
import { Sequence } from './lib/sequence';
import Preloader from './Preloader';
import ShowcaseGroup from './ShowcaseGroup';
import './alpha.css';

type Phase = 'loading' | 'burning' | 'ready' | 'done';

interface Props {
  basePath: string;
  articles: ArticleSummary[];
}

export default function AlphaAbout({ basePath, articles }: Props) {
  const chapters = useMemo(() => buildChapters(basePath, articles), [basePath, articles]);
  const timeline = useMemo(
    () =>
      buildTimeline(chapters.map((c) => ({ weight: c.weight, cardCount: cardCount(c) }))),
    [chapters],
  );
  const totalWeight = chapters.reduce((sum, c) => sum + c.weight, 0);

  const [phase, setPhase] = useState<Phase>('loading');
  const [burnFallback, setBurnFallback] = useState(false);
  const [activeNav, setActiveNav] = useState(chapters[0]?.nav ?? '');

  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const caveHostRef = useRef<HTMLDivElement>(null);
  const burnHostRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const introStarted = phase === 'ready' || phase === 'done';

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    const stage = stageRef.current;
    const probe = probeRef.current;
    const caveHost = caveHostRef.current;
    const burnHost = burnHostRef.current;
    const counter = counterRef.current;
    const bar = barRef.current;
    if (!root || !scene || !stage || !probe || !caveHost || !burnHost || !counter || !bar) return;

    let alive = true;
    // From here on the scroll story owns visibility (see [data-enhanced] in alpha.css).
    root.dataset.enhanced = '';
    const timers: number[] = [];
    const go = (next: Phase) => {
      if (alive) setPhase(next);
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phoneQuery = window.matchMedia('(max-width: 1023px)');

    // Cave canvas (made here, never by JSX, so a remount gets a fresh context).
    const cave = document.createElement('canvas');
    cave.setAttribute('role', 'img');
    cave.setAttribute('aria-label', 'מסע במערת קרח');
    caveHost.appendChild(cave);
    let renderer: DepthRenderer | null = null;
    try {
      renderer = new DepthRenderer(cave);
    } catch (error) {
      console.error('[about] cave renderer unavailable', error);
    }

    // Burn canvas for the preloader.
    const burnCanvas = document.createElement('canvas');
    burnHost.appendChild(burnCanvas);
    let burn: BurnRenderer | null = null;
    try {
      burn = new BurnRenderer(burnCanvas);
      burn.draw(0, performance.now() / 1000);
    } catch (error) {
      console.error('[about] burn renderer unavailable', error);
      setBurnFallback(true);
    }
    const disposeBurn = () => {
      burn?.dispose();
      burn = null;
      burnCanvas.remove();
    };

    // Loading: frame 0 and the fonts, with a hard timeout.
    const sequence = new Sequence(FRAME_COUNT, colorUrl, depthUrl);
    let ready = false;
    const frameZero = sequence.start().then((ok) => {
      if (!ok) console.warn('[about] first frame failed; opening on the empty stage');
    });
    const fonts = Promise.all(
      FONT_LOADS.map(([font, text]) =>
        document.fonts.load(font, text).catch((error: unknown) => {
          console.warn(`[about] font failed: ${font}`, error);
        }),
      ),
    );
    void Promise.allSettled([frameZero, fonts]).then(() => {
      ready = true;
    });
    timers.push(
      window.setTimeout(() => {
        ready = true;
      }, LOADER_TIMEOUT_MS),
    );

    // Phones: the cave flies between chapters instead of creeping evenly.
    const stationCurve = buildStationCurve(timeline, PHONE_STATION_DRIFT);

    // Elements the loop drives.
    const copyEls = chapters.map((_, i) =>
      stage.querySelector<HTMLElement>(`[data-chapter="${i}"]`),
    );
    const wordEls = copyEls.map((el) =>
      el ? Array.from(el.querySelectorAll<HTMLElement>('[data-word]')) : [],
    );
    const detailEls = copyEls.map((el) => el?.querySelector<HTMLElement>('[data-detail]') ?? null);
    const cardEls = chapters.map((_, i) =>
      Array.from(stage.querySelectorAll<HTMLElement>(`[data-card-of="${i}"]`)),
    );

    // Ring carousels: hold on a card, turn to the next, pause while hovered.
    const rings = Array.from(stage.querySelectorAll<HTMLElement>('[data-ring]')).map((el) => ({
      el,
      cards: Array.from(el.querySelectorAll<HTMLElement>('[data-ring-card]')),
      pos: 0,
      from: 0,
      to: 0,
      turning: false,
      elapsed: 0,
    }));
    const updateRings = (dt: number) => {
      for (const ring of rings) {
        if (ring.el.style.visibility !== 'visible') continue;
        const n = ring.cards.length;
        if (!ring.el.matches(':hover')) {
          ring.elapsed += dt;
          if (ring.turning) {
            const t = reduced ? 1 : Math.min(ring.elapsed / RING.turnMs, 1);
            ring.pos = ring.from + easeInOutCubic(t) * (ring.to - ring.from);
            if (t >= 1) {
              ring.turning = false;
              ring.elapsed = 0;
              ring.pos = ring.to % n;
              ring.from = ring.to = ring.pos;
            }
          } else if (ring.elapsed >= RING.holdMs) {
            ring.turning = true;
            ring.elapsed = 0;
            ring.from = ring.pos;
            ring.to = ring.pos + 1;
          }
        }
        const radius = (isPhone ? RING.phoneRadius : RING.radius) * unit;
        ring.cards.forEach((card, k) => {
          const theta = ((k - ring.pos) / n) * Math.PI * 2;
          const front = (Math.cos(theta) + 1) / 2; // 1 = facing the viewer
          const x = Math.sin(theta) * radius;
          const z = (Math.cos(theta) - 1) * radius;
          const turn = -Math.sin(theta) * 28;
          card.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
          card.style.opacity = (0.18 + 0.82 * Math.pow(front, 1.6)).toFixed(3);
          card.style.zIndex = String(Math.round(front * 100));
          card.style.filter = front > 0.97 ? '' : `blur(${((1 - front) * 2.5).toFixed(2)}px)`;
          card.toggleAttribute('data-front', front > 0.97);
        });
      }
    };

    // The ice symbol sways on its vertical axis while the last frame (contact section) is on screen.
    const TAU = Math.PI * 2;
    let swayPhase = 0;
    let swayAmp = 0;
    const updateSway = (dt: number, onLastFrame: boolean) => {
      const active = onLastFrame && !reduced;
      // Ease the swing in on arrival and out (back to the normal pose) on leaving.
      swayAmp = lerp(swayAmp, active ? SWAY.amplitude : 0, damp(active ? 0.025 : 0.1, dt));
      if (!active && swayAmp < 0.001) {
        swayAmp = 0;
        swayPhase = 0;
        return 0;
      }
      swayPhase = (swayPhase + (dt / SWAY.periodMs) * TAU) % TAU;
      return swayAmp * Math.sin(swayPhase);
    };

    // Write styles only when they change.
    const written = new Map<HTMLElement, string>();
    const applyState = (el: HTMLElement | null, s: ReturnType<typeof stateStyle>) => {
      if (!el) return;
      const opacity = s.opacity.toFixed(4);
      const y = (s.y * unit).toFixed(2);
      const key = `${opacity}|${y}|${s.visible}`;
      if (written.get(el) === key) return;
      written.set(el, key);
      el.style.opacity = opacity;
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      el.style.visibility = s.visible ? 'visible' : 'hidden';
    };
    const writtenVars = new Map<HTMLElement, string>();
    const setVar = (el: HTMLElement | null, name: string, value: number) => {
      if (!el) return;
      const text = value.toFixed(3);
      if (writtenVars.get(el) === text) return;
      writtenVars.set(el, text);
      el.style.setProperty(name, text);
    };

    // Scroll progress, unit, layout.
    let unit = 1;
    let isPhone = phoneQuery.matches;
    let target = 0;
    let progress = 0;
    const scrollRange = () => Math.max(1, scene.offsetHeight - window.innerHeight);
    const updateTarget = () => {
      target = clamp(-scene.getBoundingClientRect().top / scrollRange());
    };
    let loader: 'counting' | 'burning' | 'done' = 'counting';
    const measure = () => {
      unit = probe.getBoundingClientRect().width / 100 || 1;
      isPhone = phoneQuery.matches;
      written.clear();
      updateTarget();
      if (loader === 'counting' && burn) burn.draw(0, performance.now() / 1000);
    };
    measure();

    // Pointer for the depth parallax.
    const pointerTarget = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      if (reduced) return;
      pointerTarget.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (0.5 - event.clientY / window.innerHeight) * 2;
    };
    const onLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    // In-page links scroll to their chapter's place on the journey.
    const anchors = new Map(chapters.map((c, i) => [c.id, timeline[i]?.anchor ?? 0]));
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLElement>('[data-scroll-to]');
      if (!link) return;
      const anchor = anchors.get(link.dataset.scrollTo ?? '');
      if (anchor === undefined) return;
      event.preventDefault();
      const top = window.scrollY + scene.getBoundingClientRect().top + anchor * scrollRange();
      window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
    };

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    root.addEventListener('click', onClick);

    // The one loop: counter, burn, cave, glass, copy, cards.
    const start = performance.now();
    let last = start;
    let shown = -1;
    let burnStart = 0;
    let introFired = false;
    let nav = '';
    let raf = 0;

    const startBurn = (now: number) => {
      counter.textContent = '100';
      bar.style.transform = 'scaleX(1)';
      if (reduced || !burn) {
        loader = 'done';
        go('ready');
        disposeBurn();
        timers.push(window.setTimeout(() => go('done'), reduced ? 200 : 900));
        return;
      }
      loader = 'burning';
      burnStart = now;
      go('burning');
    };

    const tick = (now: number) => {
      const dt = clamp(now - last, 0, 100);
      last = now;

      if (loader === 'counting') {
        const elapsed = Math.max(0, now - start);
        const value = Math.floor(Math.min(elapsed / MIN_LOADER_MS, 1, ready ? 1 : 0.99) * 100);
        if (value !== shown) {
          shown = value;
          counter.textContent = String(value);
          bar.style.transform = `scaleX(${value / 100})`;
        }
        if (elapsed >= MIN_LOADER_MS && ready) startBurn(now);
      } else if (loader === 'burning' && burn) {
        const since = Math.max(0, now - burnStart);
        const t = Math.min(since / BURN_MS, 1);
        burn.draw(easeInOutCubic(t), now / 1000);
        if (!introFired && since >= INTRO_AT_MS) {
          introFired = true;
          go('ready');
        }
        if (t >= 1) {
          loader = 'done';
          go('done');
          disposeBurn();
        }
      }

      // Scroll progress and the cave frame.
      progress = lerp(progress, target, damp(SCROLL_SMOOTHING, dt));
      if (Math.abs(progress - target) < 1e-5) progress = target;
      const cavePos = isPhone && !reduced ? stationCurve(progress) : progress;
      const index = Math.round(cavePos * (FRAME_COUNT - 1));
      sequence.request(index);
      const frame = sequence.nearest(index);
      const kp = damp(POINTER_SMOOTHING, dt);
      pointer.x = lerp(pointer.x, pointerTarget.x, kp);
      pointer.y = lerp(pointer.y, pointerTarget.y, kp);
      const lastFrame = sequence.frames[FRAME_COUNT - 1];
      const sway = updateSway(dt, index === FRAME_COUNT - 1 && frame !== null && frame === lastFrame);
      if (renderer && frame) {
        renderer.draw(frame, pointer.x, pointer.y, sway);
        updateGlass(stage, cave);
      }

      // Copy blocks and cards.
      let current = 0;
      timeline.forEach((tl, i) => {
        if (progress >= tl.range[0]) current = i;
        applyState(copyEls[i] ?? null, stateStyle(progress, tl.copy));
        const enter = tl.copy.enter;
        if (enter) {
          const local = invLerp(enter[0], enter[1], progress);
          const list = wordEls[i] ?? [];
          list.forEach((word, w) => {
            setVar(word, '--reveal', clamp((local - (w / list.length) * 0.58) / 0.34));
          });
          setVar(detailEls[i] ?? null, '--detail', clamp((local - 0.62) / 0.38));
        }
        const cardTimings = isPhone ? tl.cardsPhone : tl.cardsDesktop;
        (cardEls[i] ?? []).forEach((card, k) => {
          const timing = cardTimings[k];
          if (timing) applyState(card, stateStyle(progress, timing));
        });
      });
      updateRings(dt);

      const navId = chapters[current]?.nav ?? '';
      if (navId !== nav) {
        nav = navId;
        if (alive) setActiveNav(navId);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      delete root.dataset.enhanced;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      root.removeEventListener('click', onClick);
      sequence.dispose();
      renderer?.dispose();
      cave.remove();
      disposeBurn();
    };
  }, [chapters, timeline]);

  const sceneHeight = `${100 + totalWeight * VH_PER_WEIGHT}vh`;
  const sceneHeightPhone = `${100 + totalWeight * VH_PER_WEIGHT_PHONE}vh`;

  return (
    <div className="ap-root" dir="rtl" ref={rootRef}>
      <div
        className="ap-scene"
        ref={sceneRef}
        style={{ '--scene-h': sceneHeight, '--scene-h-phone': sceneHeightPhone } as CSSProperties}
      >
        <div className="ap-stage" ref={stageRef}>
          <div aria-hidden="true" className="ap-probe" ref={probeRef} />
          <div className="ap-cave" ref={caveHostRef} />
          <div aria-hidden="true" className="ap-shade" />
          <div className="ap-content">
            {chapters.map((chapter, i) =>
              chapter.cards?.length ? (
                <CardGroup
                  cards={chapter.cards}
                  chapterIndex={i}
                  key={`cards-${chapter.id}`}
                  layout={chapter.cardLayout}
                />
              ) : chapter.showcase?.length ? (
                <ShowcaseGroup
                  articles={chapter.id === 'articles'}
                  basePath={basePath}
                  chapterIndex={i}
                  items={chapter.showcase}
                  key={`showcase-${chapter.id}`}
                />
              ) : null,
            )}
            {chapters.map((chapter, i) => (
              <CopyState
                chapter={chapter}
                index={i}
                intro={introStarted}
                isHero={i === 0}
                isLast={i === chapters.length - 1}
                key={chapter.id}
              />
            ))}
          </div>
          <Header activeNav={activeNav} basePath={basePath} revealed={introStarted} />
          <Preloader
            barRef={barRef}
            burnHostRef={burnHostRef}
            counterRef={counterRef}
            fallback={burnFallback}
            phase={phase}
          />
        </div>
      </div>
      <Cursor active={introStarted} />
    </div>
  );
}
