import type { Ref } from 'react';

interface Props {
  phase: string;
  fallback: boolean;
  burnHostRef: Ref<HTMLDivElement>;
  counterRef: Ref<HTMLSpanElement>;
  barRef: Ref<HTMLDivElement>;
}

export default function Preloader({ phase, fallback, burnHostRef, counterRef, barRef }: Props) {
  return (
    <div className="ap-preloader" data-fallback={fallback || undefined} data-phase={phase}>
      <div className="ap-burn" ref={burnHostRef} />
      <div className="ap-loader-ui">
        <p aria-label="Loading" className="ap-counter ap-trim ap-serif" dir="ltr" role="status">
          <span ref={counterRef}>0</span>%
        </p>
        <div className="ap-track">
          <div className="ap-bar" ref={barRef} />
        </div>
      </div>
    </div>
  );
}
