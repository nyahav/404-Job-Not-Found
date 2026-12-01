import type { CSSProperties } from 'react';
import type { ChapterData } from './content';

interface Props {
  chapter: ChapterData;
  index: number;
  isHero: boolean;
  isLast: boolean;
  intro: boolean;
}

const words = (text: string) => text.split(/\s+/).filter(Boolean);

/** One block of copy: two-line headline (word by word) + the copy column. */
export default function CopyState({ chapter, index, isHero, isLast, intro }: Props) {
  const Heading = isHero ? 'h1' : 'h2';
  const line1 = words(chapter.line1);
  const line2 = words(chapter.line2);

  const renderWords = (list: string[], offset: number, accent: number[] = []) =>
    list.map((word, i) => (
      <span key={`${word}-${i}`}>
        <span
          className={accent.includes(i) ? 'ap-word ap-word--accent' : 'ap-word'}
          data-word
          style={{ '--i': offset + i } as CSSProperties}
        >
          {word}
        </span>
        {i < list.length - 1 ? ' ' : null}
      </span>
    ));

  return (
    <section
      aria-labelledby={`ap-${chapter.id}-title`}
      className={['ap-copy', isHero && intro ? 'is-intro' : ''].filter(Boolean).join(' ')}
      data-chapter={index}
      data-last={isLast || undefined}
      data-start-hidden={!isHero || undefined}
      data-wide={chapter.wide || undefined}
      id={chapter.id}
    >
      <Heading className="ap-headline" dir={chapter.headlineDir} id={`ap-${chapter.id}-title`}>
        <span className="ap-trim ap-sans ap-line1">{renderWords(line1, 0, chapter.line1Accent)}</span>{' '}
        <span className="ap-trim ap-serif ap-line2">{renderWords(line2, line1.length)}</span>
      </Heading>
      <div className="ap-detail" data-detail>
        {chapter.detail}
      </div>
    </section>
  );
}
