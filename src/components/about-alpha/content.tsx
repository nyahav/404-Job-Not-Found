import type { ReactNode } from 'react';
import { createArticleCards, type ArticleSummary, type ShowcaseCardItem } from '../site/articleCards';
import { featureItems } from '../site/FeatureBento';

export interface CardData {
  meta: ReactNode;
  title: string;
  body: ReactNode;
  /** Desktop vertical stagger, in design px. */
  offset: number;
  /** Number and title on one line (toolkit cards). */
  inlineTitle?: boolean;
  /** The highlighted card (centred in the experience layout). */
  featured?: boolean;
}

/**
 * How a chapter's glass cards are laid out on desktop: a staggered row (default), the experience
 * grid with the featured card in the centre, or a rotating 3D ring.
 */
export type CardLayout = 'row' | 'journey' | 'ring';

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
  cardLayout?: CardLayout;
  /** The site's own showcase cards (same component and look as the old home page). */
  showcase?: ShowcaseCardItem[];
  /** Direction of the headline, for the English headlines. */
  headlineDir?: 'ltr';
  /** Indexes of words in line 1 to show in the accent colour. */
  line1Accent?: number[];
}

/** How many scroll-driven elements a chapter has (a ring moves as one). */
export const cardCount = (chapter: ChapterData) =>
  chapter.cardLayout === 'ring' && chapter.cards?.length
    ? 1
    : (chapter.cards?.length ?? chapter.showcase?.length ?? 0);

export interface NavLink {
  id: string;
  label: string;
}

export const NAV_LINKS: NavLink[] = [
  { id: 'intro', label: 'אודות' },
  { id: 'journey', label: 'ניסיון' },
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
const PROJECT_REPO = 'https://github.com/nyahav/Multi-agent-customer-support-on-AWS';
const PROJECT_VIDEO =
  'https://github.com/user-attachments/assets/7704c157-7519-4056-8d67-584bd62e0a2a';

const experience = [
  {
    role: 'מהנדס תוכנה',
    company: 'PTBox',
    period: 'יוני 2025 – יוני 2026',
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
    title: 'שפות ופיתוח',
    skills: 'Python, FastAPI, Java, Kotlin, JavaScript, TypeScript, React',
    dir: 'ltr' as const,
  },
  {
    number: '02',
    title: 'תשתיות וענן',
    skills: 'Docker, Kubernetes, RabbitMQ, AWS, GCP, Helm, Terraform, GitHub Actions',
    dir: 'ltr' as const,
  },
  {
    number: '03',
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
      cardLayout: 'journey',
      cards: experience.map((job, index) => ({
        offset: 0,
        featured: index === 0,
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
          <div className="ap-actions">
            <a
              className="ap-btn ap-btn--ghost"
              data-cursor-label="קוד"
              dir="ltr"
              href={PROJECT_REPO}
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub Repo <span aria-hidden="true">↗</span>
            </a>
            <a
              className="ap-btn ap-btn--ghost"
              data-cursor-label="צפייה"
              dir="ltr"
              href={PROJECT_VIDEO}
              rel="noopener noreferrer"
              target="_blank"
            >
              Watch Video <span aria-hidden="true">▶</span>
            </a>
          </div>
        </>
      ),
    },
    {
      id: 'education',
      nav: 'education',
      weight: 1.8,
      line1: 'הנדסה טובה',
      line2: 'מרגישה פשוטה.',
      detail: <p>סקרנות, למידה, ועבודת צוות - בכל תחנה.</p>,
      cardLayout: 'ring',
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
        ...skillGroups.map((group) => ({
          offset: 0,
          meta: (
            <>
              <span>כלים</span>
              <span aria-hidden="true">{group.number}</span>
            </>
          ),
          title: group.title,
          body: <p dir={group.dir}>{group.skills}</p>,
        })),
        ...principles.map((principle) => ({
          offset: 0,
          meta: <span>{principle.number}</span>,
          title: principle.title,
          body: <p>{principle.description}</p>,
        })),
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
      line1: 'תמיד נשאר משהו',
      line1Accent: [0],
      line2: 'לבנות.',
      detail: (
        <>
          <p className="ap-cta-big">נדבר?</p>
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
