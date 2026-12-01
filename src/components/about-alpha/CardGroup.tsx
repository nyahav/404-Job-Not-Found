import type { CSSProperties } from 'react';
import { CARD_BLUR } from './config';
import type { CardData } from './content';

interface Props {
  chapterIndex: number;
  cards: CardData[];
}

/** A chapter's frosted-glass cards. Each card is shown and hidden by the scroll loop. */
export default function CardGroup({ chapterIndex, cards }: Props) {
  return (
    <div className="ap-cards" data-count={cards.length}>
      {cards.map((card) => (
        <article
          className="ap-card"
          data-card-of={chapterIndex}
          key={card.title}
          style={{ '--offset': card.offset } as CSSProperties}
        >
          <canvas aria-hidden="true" className="ap-glass" data-blur={CARD_BLUR} />
          <div className="ap-card__body">
            <p className="ap-card__meta">{card.meta}</p>
            <h3>{card.title}</h3>
            <div className="ap-card__text">{card.body}</div>
          </div>
        </article>
      ))}
    </div>
  );
}
