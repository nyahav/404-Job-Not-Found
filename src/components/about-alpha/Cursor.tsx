import { useEffect, useRef } from 'react';
import { CURSOR_SMOOTHING } from './config';
import { damp, lerp } from './lib/motion';

/** Ring cursor that trails the pointer, grows over links and shows a label. */
export default function Cursor({ active }: { active: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const label = labelRef.current;
    if (!root || !label || !window.matchMedia('(pointer: fine)').matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let targetX = x;
    let targetY = y;
    let last = performance.now();
    let raf = 0;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      root.classList.add('is-visible');
    };
    const onLeave = () => root.classList.remove('is-visible');
    const onOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const hit = target?.closest('a, button, [data-cursor-label]');
      root.classList.toggle('is-hover', Boolean(hit));
      const text = hit?.getAttribute('data-cursor-label');
      if (text) {
        label.textContent = text;
        root.classList.add('has-label');
      } else {
        root.classList.remove('has-label');
      }
    };

    const tick = (now: number) => {
      const k = damp(CURSOR_SMOOTHING, Math.max(0, now - last));
      last = now;
      x = lerp(x, targetX, k);
      y = lerp(y, targetY, k);
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.addEventListener('pointerover', onOver);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('pointerover', onOver);
    };
  }, []);

  return (
    <div aria-hidden="true" className="ap-cursor" data-active={active} ref={rootRef}>
      <span className="ap-cursor__ring" />
      <span className="ap-cursor__dot" />
      <span className="ap-cursor__label" ref={labelRef} />
    </div>
  );
}
