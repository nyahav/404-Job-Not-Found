import type { ReactNode } from 'react';
import { createArticleCards, type ArticleSummary, type ShowcaseCardItem } from '../site/articleCards';
import { featureItems } from '../site/FeatureBento';

export interface CardData {
  meta: ReactNode;
  title: string;
  body: ReactNode;
  /** Desktop vertical stagger, in design px. */
  offset: number;
}

export interface ChapterData {
  id: string;
  /** Which nav pill link is active while this chapter shows. */
  nav: string;
  /** Share of the scroll this chapter gets. */
  weight: number;
  line1: string;
  line2: string;
  detail?: ReactNode;
  /** A wider copy column for the longer paragraphs. */
  wide?: boolean;
  cards?: CardData[];
  /** The site's own showcase cards (same component and look as the old home page). */
  showcase?: ShowcaseCardItem[];
  /** Direction of the headline, for the English headlines. */
  headlineDir?: 'ltr';
}

/** How many scroll-driven cards a chapter has. */
export const cardCount = (chapter: ChapterData) =>
  chapter.cards?.length ?? chapter.showcase?.length ?? 0;

export interface NavLink {
  id: string;
  label: string;
}

export const NAV_LINKS: NavLink[] = [
  { id: 'intro', label: 'אודות' },
  { id: 'journey', label: 'ניסיון' },
  { id: 'toolkit', label: 'כלים' },
  { id: 'project', label: 'פרויקט' },
  { id: 'education', label: 'השכלה' },
  { id: 'explore', label: 'לחקור' },
  { id: 'articles', label: 'מאמרים' },
  { id: 'contact', label: 'צור קשר' },
];

export const RESUME_FILE = 'Yahav-Nir-Resume.pdf';
export const resumeUrl = (basePath: string) => `${basePath}${RESUME_FILE}`;

interface SiteLink {
  href: string;
  label: string;
  current?: boolean;
  external?: boolean;
  download?: string;
}

export const siteLinks = (basePath: string): SiteLink[] => [
  { href: basePath, label: 'Home', current: true },
  { href: `${basePath}cloud-architect/`, label: 'Cloud Architect' },
  { href: `${basePath}database-explorer/`, label: 'Database Explorer' },
  { href: `${basePath}3-am/`, label: '3AM Incident Lab' },
  { href: `${basePath}articles/`, label: 'Articles' },
  { href: resumeUrl(basePath), label: 'Resume (PDF)', download: RESUME_FILE },
  { href: 'https://www.linkedin.com/in/nir-yahav/', label: 'LinkedIn', external: true },
  { href: 'https://github.com/nyahav', label: 'GitHub', external: true },
];

const EMAIL = 'yahavnirr@gmail.com';

const experience = [
  {
    role: 'מהנדס תוכנה',
    company: 'PTBox',
    period: 'יוני 2025 – היום',
    highlights: [
      'תכנון שירות תזמור מרכזי שהגדיל את תפוקת הכלים פי 3 והפחית את זמן התזמון מ־200 ל־5 מילישניות, באמצעות מתזמן משוקלל ומטמון בזיכרון.',
      'הפחתת קריסות OOM של קונטיינרים בכ־90% באמצעות בקרת קבלה היברידית, תעדוף משימות ומנגנון התאוששות מבוסס Docker.',
      'הובלת מעבר ממערכת SQL ותיקה לארכיטקטורת SQL/NoSQL היברידית, ושילוב אימות משתמשים אחוד מבוסס Keycloak בשירותי Python ו־Kotlin.',
    ],
  },
  {
    role: 'מהנדס תמיכה',
    company: 'Base44',
    period: 'פברואר 2025 – יוני 2025',
    highlights: [
      'אבחון תקלות API ואינטגרציה ב־React וב־JavaScript, איתור גורמי שורש והעברת ממצאים הניתנים לשחזור.',
    ],
  },
  {
    role: 'אנליסט נתונים',
    company: 'HR Signal',
    period: 'יוני 2024 – פברואר 2025',
    highlights: [
      'ניתוח נתונים ב־BigQuery ובניית אוטומציות סטטיסטיות ב־Python, שהפחיתו ב־15% את עבודת הדיווח הידנית החוזרת.',
    ],
  },
  {
    role: 'מהנדס NOC',
    company: 'Check Point Software',
    period: 'דצמבר 2022 – פברואר 2024',
    highlights: ['פתרון תקלות Linux ורשתות ושיפור תהליך ההטמעה, שקיצר את זמן האינטגרציה ב־30%.'],
  },
];

const skillGroups = [
  {
    number: '01',
    mark: 'λ',
    title: 'שפות ופיתוח',
    skills: 'Python, FastAPI, Java, Kotlin, JavaScript, TypeScript, React',
    dir: 'ltr' as const,
  },
  {
    number: '02',
    mark: '⌘',
    title: 'תשתיות וענן',
    skills: 'Docker, Kubernetes, RabbitMQ, AWS, GCP, Helm, Terraform, GitHub Actions',
    dir: 'ltr' as const,
  },
  {
    number: '03',
    mark: '∿',
    title: 'מערכות ונתונים',
    skills: 'מערכות מבוזרות, תכנון API, PostgreSQL, MySQL, MongoDB, BigQuery',
    dir: 'rtl' as const,
  },
];

const principles = [
  {
    number: '01 / אמינות',
    title: 'מערכות שאפשר לסמוך עליהן.',
    description: 'תכנון שמביא בחשבון כשלים, עומסים, והתאוששות — עוד לפני שהם מגיעים לייצור.',
  },
  {
    number: '02 / בהירות',
    title: 'להפוך את המורכב לפשוט.',
    description: 'חשיבה מערכתית ופרטים קטנים שמקלים על אנשים להבין, לתחזק, ולהמשיך לבנות.',
  },
  {
    number: '03 / עבודת צוות',
    title: 'לבנות טוב יותר, ביחד.',
    description: 'סקרנות, למידה, אחריות, ותקשורת טובה לאורך כל הדרך.',
  },
];

const JOB_OFFSETS = [0, 72, 24, 96];
const TRIO_OFFSETS = [0, 120, 40];

export function buildChapters(basePath: string, articles: ArticleSummary[]): ChapterData[] {
  return [
    {
      id: 'intro',
      nav: 'intro',
      weight: 1,
      line1: 'יהב ניר.',
      line2: 'מהנדס תוכנה.',
      wide: true,
      detail: (
        <>
          <p>מהנדס תוכנה, בונה מערכות שאפשר לסמוך עליהן.</p>
          <p>
            אני מתכנן ומפתח שירותי בקאנד ומערכות מבוזרות - עם אהבה לביצועים, לאמינות, ולפרטים
            הקטנים שעושים מערכת טובה למערכת מצוינת.
          </p>
          <div className="ap-actions">
            <a
              className="ap-btn ap-btn--accent"
              data-cursor-label="כניסה"
              data-scroll-to="journey"
              href="#journey"
            >
              מתחילים לחקור <span aria-hidden="true">↙</span>
            </a>
            <a
              className="ap-btn ap-btn--ghost"
              data-cursor-label="הורדה"
              download={RESUME_FILE}
              href={resumeUrl(basePath)}
              type="application/pdf"
            >
              קורות חיים <span aria-hidden="true">↓</span>
            </a>
          </div>
        </>
      ),
    },
    {
      id: 'journey',
      nav: 'journey',
      weight: 2.6,
      line1: 'המסע',
      line2: 'המקצועי.',
      detail: <p>ארבע תחנות. מסלול אחד של פתרון בעיות, אחריות וצמיחה.</p>,
      cards: experience.map((job, index) => ({
        offset: JOB_OFFSETS[index] ?? 0,
        meta: (
          <>
            <span dir="ltr">{job.company}</span>
            <span>{job.period}</span>
          </>
        ),
        title: job.role,
        body: (
          <ul>
            {job.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        ),
      })),
    },
    {
      id: 'toolkit',
      nav: 'toolkit',
      weight: 1.6,
      line1: 'הכלים הם',
      line2: 'רק ההתחלה.',
      detail: <p>הטכנולוגיה משתנה. היכולת לבחור את הכלי הנכון נשארת.</p>,
      cards: skillGroups.map((group, index) => ({
        offset: TRIO_OFFSETS[index] ?? 0,
        meta: (
          <>
            <span>{group.number}</span>
            <span aria-hidden="true">{group.mark}</span>
          </>
        ),
        title: group.title,
        body: <p dir={group.dir}>{group.skills}</p>,
      })),
    },
    {
      id: 'project',
      nav: 'project',
      weight: 1.2,
      line1: 'תמיכה חכמה.',
      line2: 'עם אדם בלולאה.',
      wide: true,
      detail: (
        <>
          <p className="ap-detail__title">פלטפורמת תמיכת לקוחות מבוססת AI</p>
          <p>
            בניית תהליך עבודה מרובה סוכנים עם LangGraph,‏ FastAPI ו־Amazon Bedrock, הכולל RAG מודע
            להקשר, ניתוח סנטימנט, ניתוב לפי רמת ביטחון והעברה לאיש צוות בעת הצורך באמצעות SageMaker
            A2I. הפרויקט כולל גם פריסה מקומית ב־Kubernetes, ניטור ב־Prometheus וב־Grafana ותשתית AWS
            EKS המנוהלת באמצעות Terraform.
          </p>
          <div aria-label="טכנולוגיות הפרויקט" className="ap-tags" dir="ltr" role="list">
            {['LangGraph', 'FastAPI', 'Amazon Bedrock', 'Kubernetes', 'Terraform'].map((tag) => (
              <span key={tag} role="listitem">
                {tag}
              </span>
            ))}
          </div>
        </>
      ),
    },
    {
      id: 'values',
      nav: 'project',
      weight: 1.6,
      line1: 'הנדסה טובה',
      line2: 'מרגישה פשוטה.',
      cards: principles.map((principle, index) => ({
        offset: TRIO_OFFSETS[index] ?? 0,
        meta: <span>{principle.number}</span>,
        title: principle.title,
        body: <p>{principle.description}</p>,
      })),
    },
    {
      id: 'education',
      nav: 'education',
      weight: 1.4,
      line1: 'יסודות',
      line2: 'להמשך הדרך.',
      detail: <p>סקרנות, למידה, ועבודת צוות - בכל תחנה.</p>,
      cards: [
        {
          offset: 0,
          meta: (
            <>
              <span>השכלה</span>
              <span aria-hidden="true">01</span>
            </>
          ),
          title: 'תואר ראשון במדעי המחשב',
          body: <p>האוניברסיטה הפתוחה · 2020–2024</p>,
        },
        {
          offset: 180,
          meta: (
            <>
              <span>שירות צבאי</span>
              <span aria-hidden="true">02</span>
            </>
          ),
          title: 'לוחם וחובש קרבי',
          body: <p>פלס״ר 7. הכשרת חיילים למצבי לחץ ופיתוח עבודת צוות, אחריות ויכולת הסתגלות.</p>,
        },
      ],
    },
    {
      id: 'explore',
      nav: 'explore',
      weight: 1.5,
      line1: 'Built to be',
      line2: 'explored.',
      headlineDir: 'ltr',
      detail: (
        <p className="ap-eyebrow" dir="ltr">
          Explore / 01—03
        </p>
      ),
      showcase: featureItems,
    },
    {
      id: 'articles',
      nav: 'articles',
      weight: 1.5,
      line1: 'The notebook',
      line2: 'Articles.',
      headlineDir: 'ltr',
      detail: (
        <a className="ap-link" dir="ltr" href={`${basePath}articles/`}>
          All articles <span aria-hidden="true">↗</span>
        </a>
      ),
      showcase: createArticleCards(articles, 3),
    },
    {
      id: 'contact',
      nav: 'contact',
      weight: 1,
      line1: 'נשאר משהו',
      line2: 'לבנות.',
      detail: (
        <>
          <p>נדבר?</p>
          <div className="ap-actions">
            <a
              className="ap-btn ap-btn--accent"
              data-cursor-label="כתבו לי"
              dir="ltr"
              href={`mailto:${EMAIL}`}
            >
              {EMAIL} <span aria-hidden="true">↗</span>
            </a>
            <a
              className="ap-btn ap-btn--ghost"
              href="https://www.linkedin.com/in/nir-yahav/"
              rel="noopener noreferrer"
              target="_blank"
            >
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <a
              className="ap-btn ap-btn--ghost"
              data-cursor-label="הורדה"
              download={RESUME_FILE}
              href={resumeUrl(basePath)}
              type="application/pdf"
            >
              קורות חיים <span aria-hidden="true">↓</span>
            </a>
          </div>
        </>
      ),
    },
  ];
}
