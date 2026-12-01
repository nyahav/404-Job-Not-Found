import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { CARD_BLUR } from './config';
import type { CardData, CardLayout } from './content';

interface Props {
  chapterIndex: number;
  cards: CardData[];
  layout?: CardLayout;
}

const MAX_TILT_DEG = 6;

/** Tilts a card toward the pointer (uses the CSS `rotate` property, so the scroll transform is untouched). */
function tilt(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = event.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (event.clientX - r.left) / r.width - 0.5;
  const y = (event.clientY - r.top) / r.height - 0.5;
  const angle = Math.min(1, Math.hypot(x, y) * 2) * MAX_TILT_DEG;
  el.style.rotate = `${-y} ${x} 0 ${angle.toFixed(2)}deg`;
}

function untilt(event: ReactPointerEvent<HTMLElement>) {
  event.currentTarget.style.rotate = '';
}

function CardBody({ card }: { card: CardData }) {
  return (
    <div className="ap-card__body">
      {card.inlineTitle ? (
        <div className="ap-card__head">
          <span className="ap-card__num">{card.meta}</span>
          <h3>{card.title}</h3>
        </div>
      ) : (
        <>
          <p className="ap-card__meta">{card.meta}</p>
          <h3>{card.title}</h3>
        </>
      )}
      <div className="ap-card__text">{card.body}</div>
    </div>
  );
}

/** A chapter's frosted-glass cards. The scroll loop shows and hides them (or the ring as a whole). */
export default function CardGroup({ chapterIndex, cards, layout = 'row' }: Props) {
  if (layout === 'ring') {
    return (
      <div className="ap-ring" data-card-of={chapterIndex} data-ring>
        <div className="ap-ring__stage">
          {cards.map((card, k) => (
            <article className="ap-card ap-ring__card" data-ring-card={k} key={card.title}>
              <CardBody card={card} />
            </article>
          ))}
        </div>
      </div>
    );
  }

  const tiltable = layout === 'journey';
  return (
    <div className="ap-cards" data-count={cards.length} data-layout={layout}>
      {cards.map((card, k) => (
        <article
          className="ap-card"
          data-card-of={chapterIndex}
          data-featured={card.featured || undefined}
          data-slot={layout === 'journey' ? k : undefined}
          data-tilt={tiltable || undefined}
          key={card.title}
          onPointerLeave={tiltable ? untilt : undefined}
          onPointerMove={tiltable ? tilt : undefined}
          style={{ '--offset': card.offset } as CSSProperties}
        >
          <canvas aria-hidden="true" className="ap-glass" data-blur={CARD_BLUR} />
          <CardBody card={card} />
        </article>
      ))}
    </div>
  );
}
