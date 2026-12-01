import { useEffect, useRef, useState } from 'react';
import { MENU_ICON_URL, PILL_BLUR } from './config';
import { NAV_LINKS, siteLinks } from './content';

interface Props {
  basePath: string;
  revealed: boolean;
  activeNav: string;
}

export default function Header({ basePath, revealed, activeNav }: Props) {
  const [open, setOpen] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <header className={revealed ? 'ap-header is-revealed' : 'ap-header'}>
      <a aria-label="404 Job Not Found home" className="ap-brand" dir="ltr" href={basePath}>
        <span className="ap-brand__mark">404</span>
        <span aria-hidden="true" className="ap-brand__slash">
          /
        </span>
        <span>Job Not Found</span>
      </a>

      <div className="ap-controls" ref={controlsRef}>
        <nav aria-label="ניווט בעמוד" className="ap-pill">
          <canvas aria-hidden="true" className="ap-glass" data-blur={PILL_BLUR} />
          {NAV_LINKS.map((link) => (
            <a
              aria-current={activeNav === link.id ? 'true' : undefined}
              className="ap-pill__link"
              data-scroll-to={link.id}
              href={`#${link.id}`}
              key={link.id}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ap-menu">
          <button
            aria-controls="ap-menu-panel"
            aria-expanded={open}
            className="ap-menu__label"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            Menu
          </button>
          <button
            aria-controls="ap-menu-panel"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="ap-menu__icon"
            onClick={() => setOpen((value) => !value)}
            ref={toggleRef}
            type="button"
          >
            <img alt="" height={12} src={MENU_ICON_URL} width={12} />
          </button>
        </div>

        <div
          aria-label="Site navigation"
          className={open ? 'ap-menu-panel is-open' : 'ap-menu-panel'}
          dir="ltr"
          id="ap-menu-panel"
          role="navigation"
        >
          {siteLinks(basePath).map((link) => (
            <a
              aria-current={link.current ? 'page' : undefined}
              download={link.download}
              href={link.href}
              key={link.href}
              onClick={() => setOpen(false)}
              rel={link.external ? 'noopener noreferrer' : undefined}
              tabIndex={open ? undefined : -1}
              target={link.external ? '_blank' : undefined}
            >
              {link.label}
              {link.external ? <span aria-hidden="true"> ↗</span> : null}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
