import ShowcaseCard from '../site/ShowcaseCard';
import type { ShowcaseCardItem } from '../site/articleCards';

interface Props {
  basePath: string;
  chapterIndex: number;
  items: ShowcaseCardItem[];
  articles?: boolean;
}

/**
 * The site's own showcase cards (projects or articles), unchanged in look and hover effects.
 * Each card sits in a wrapper the scroll loop fades in and out, like the glass cards.
 */
export default function ShowcaseGroup({ basePath, chapterIndex, items, articles }: Props) {
  return (
    <div
      className={['ap-showcase', 'feature-grid', articles && 'feature-grid--articles']
        .filter(Boolean)
        .join(' ')}
      dir={articles ? 'rtl' : 'ltr'}
    >
      {items.map((item, index) => (
        <div
          className="ap-showcase__item"
          data-card-of={chapterIndex}
          key={item.layout === 'feature' ? item.href : item.id}
        >
          <ShowcaseCard basePath={basePath} index={index} item={item} spotlight />
        </div>
      ))}
    </div>
  );
}
