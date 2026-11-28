import React, { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen, ChevronsLeft, ChevronsRight, House, LayoutTemplate, Library, Menu, Monitor, Moon, Network, Settings, Sun, X,
} from 'lucide-react';
import { useTheme, type ThemePreference } from './theme';
import { ALL_PATHS } from '@/data/learning/paths';
import { CASE_LIBRARY } from '@/data/cases';

/**
 * App shell in the ModSimCompass design language: a sidebar of sections, each with its pages always in view on a
 * desktop, a three-way theme switch at the bottom, and a drawer on narrow screens.
 */

/** The app's mark: a ring with a small organisation tree, the top node in the accent colour. */
export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brand-compass" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle className="bc-disc" cx="16" cy="16" r="14" strokeWidth="2.6" />
      <path d="M16 12.5v4M16 16.5h-6v4M16 16.5h6v4" fill="none" stroke="var(--text-subtle)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="bc-north" cx="16" cy="10" r="3.2" />
      <circle className="bc-star" cx="10" cy="22" r="2.8" />
      <circle className="bc-star" cx="22" cy="22" r="2.8" />
    </svg>
  );
}

interface SubLink { to: string; label: string; num?: number }
interface Section { to: string; label: string; icon: typeof House; links: SubLink[]; also?: string[] }

const SECTIONS: Section[] = [
  { to: '/', label: 'Home', icon: House, links: [] },
  {
    to: '/learn', label: 'Learn', icon: BookOpen, also: ['/challenges', '/viz'],
    links: [...ALL_PATHS.map((p, i) => ({ to: `/learn/${p.id}`, label: p.title, num: i + 1 })), { to: '/challenges', label: 'Practice' }],
  },
  {
    to: '/cases', label: 'Cases', icon: Network,
    links: CASE_LIBRARY.map(c => ({ to: `/cases/${c.id}`, label: c.title })),
  },
  { to: '/studio', label: 'Studio', icon: LayoutTemplate, links: [] },
  { to: '/encyclopedia', label: 'Reference', icon: Library, links: [] },
];

const THEMES: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor },
];

const under = (p: string, to: string) => (to === '/' ? p === '/' : p === to || p.startsWith(`${to}/`));

/** Whether a sub-link is the current page. Reference tabs are told apart by their `?tab=`. */
function isCurrent(pathname: string, search: string, l: SubLink): boolean {
  const [path, query] = l.to.split('?');
  if (path === '/encyclopedia') {
    if (pathname !== '/encyclopedia') return false;
    const want = query ? new URLSearchParams(query).get('tab') : null;
    return (want ?? 'articles') === (new URLSearchParams(search).get('tab') ?? 'articles');
  }
  return under(pathname, path!);
}

function ThemeSwitch() {
  const { preference, setPreference } = useTheme();
  const i = Math.max(0, THEMES.findIndex(t => t.value === preference));
  const cur = THEMES[i]!, next = THEMES[(i + 1) % THEMES.length]!, CurIcon = cur.icon;
  return (
    <>
      <div className="theme-switch" role="group" aria-label="Theme">
        {THEMES.map(t => (
          <button key={t.value} type="button" aria-pressed={preference === t.value} aria-label={`${t.label} theme`} title={t.label} onClick={() => setPreference(t.value)}>
            <t.icon size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
      <button type="button" className="nav-item theme-cycle" data-label={`Theme: ${cur.label}`} aria-label={`Theme: ${cur.label}. Switch to ${next.label}`} onClick={() => setPreference(next.value)}>
        <CurIcon size={18} aria-hidden="true" />
      </button>
    </>
  );
}

function NavSection({ section, onNav }: { section: Section; onNav: () => void }) {
  const { pathname, search } = useLocation();
  const Icon = section.icon;
  const inside = under(pathname, section.to) || (section.also ?? []).some(a => under(pathname, a));
  const onPage = section.links.some(l => isCurrent(pathname, search, l));
  return (
    <li className="nav-section">
      <Link
        to={section.to}
        className={`nav-item${inside ? ' within' : ''}`}
        aria-current={inside && !onPage && pathname === section.to ? 'page' : undefined}
        data-label={section.label}
        onClick={onNav}
      >
        <Icon size={18} aria-hidden="true" />
        <span className="nav-text">{section.label}</span>
      </Link>
      {section.links.length > 0 && (
        <ul className="nav-sub" aria-label={`${section.label} pages`}>
          {section.links.map(l => (
            <li key={l.to}>
              <Link to={l.to} className="nav-sub-item" aria-current={isCurrent(pathname, search, l) ? 'page' : undefined} onClick={onNav}>
                {l.num !== undefined && <span className="nav-sub-num" aria-hidden="true">{l.num}</span>}
                <span>{l.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

const TITLES: Array<[string, string]> = [
  ['/learn', 'Learn'], ['/challenges', 'Practice'], ['/viz', 'Learn'], ['/cases', 'Cases'],
  ['/studio', 'Studio'], ['/encyclopedia', 'Reference'], ['/settings', 'Settings'],
];

export function AppShell() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('org-design-lab:sidebar') === 'collapsed'; } catch { return false; }
  });
  const [drawer, setDrawer] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 820px)');
    const update = () => setIsNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => { setDrawer(false); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDrawer(false); menuBtn.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  const toggleCollapsed = () => setCollapsed(c => {
    try { localStorage.setItem('org-design-lab:sidebar', c ? 'open' : 'collapsed'); } catch { /* storage unavailable */ }
    return !c;
  });
  const closeDrawer = () => { if (drawer) { setDrawer(false); menuBtn.current?.focus(); } };
  const title = location.pathname === '/' ? 'Home' : TITLES.find(([p]) => under(location.pathname, p))?.[1] ?? 'Org Design Lab';
  // The Studio editor (a single design) fills the viewport edge-to-edge; its home keeps the padded layout.
  // The Reference section (both Concepts and Timeline) also goes full-bleed so it spans the whole window;
  // individual concept pages (/encyclopedia/:id) keep the normal padded layout.
  const onReference = location.pathname === '/encyclopedia';
  const bleed = /^\/studio\/.+/.test(location.pathname) || onReference;
  // The Studio home keeps its padded layout but drops the redundant top toolbar (the sidebar already names the section).
  const noTopbar = location.pathname === '/studio';

  return (
    <div className={`shell${collapsed && !isNarrow ? ' collapsed' : ''}${drawer ? ' drawer-open' : ''}${bleed ? ' bleed' : ''}${noTopbar ? ' no-topbar' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="drawer-backdrop" onClick={closeDrawer} aria-hidden="true" />
      <nav id="main-navigation" className="sidebar" aria-label="Main navigation" inert={isNarrow && !drawer ? true : undefined}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" className="brand" onClick={closeDrawer}>
            <span className="brand-mark" aria-hidden="true"><BrandMark /></span>
            <span className="brand-text"><span className="brand-name">Org Design Lab</span><br /><span className="brand-sub">IT organisation design</span></span>
            <span className="sr-only">, Home</span>
          </Link>
          <button type="button" className="btn ghost small mobile-only" onClick={closeDrawer} aria-label="Close navigation menu"><X size={16} aria-hidden="true" /></button>
        </div>
        <ul className="nav-sections">{SECTIONS.map(sec => <NavSection key={sec.to} section={sec} onNav={closeDrawer} />)}</ul>
        <div className="nav-group sidebar-bottom">
          <Link to="/settings" className="nav-item" data-label="Settings" aria-label={collapsed ? 'Settings' : undefined} onClick={closeDrawer}>
            <Settings size={18} aria-hidden="true" /><span className="nav-text">Settings</span>
          </Link>
          <ThemeSwitch />
          <button
            type="button" className="nav-item nav-collapse desktop-only"
            data-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={toggleCollapsed}
          >
            {collapsed ? <ChevronsRight size={18} aria-hidden="true" /> : <ChevronsLeft size={18} aria-hidden="true" />}
          </button>
        </div>
      </nav>
      <div className="main-col">
        <header className="toolbar">
          <button
            ref={menuBtn} type="button" className="btn small mobile-only"
            onClick={() => setDrawer(d => !d)}
            aria-expanded={drawer} aria-controls="main-navigation"
            aria-label={drawer ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <Menu size={16} aria-hidden="true" /> Menu
          </button>
          <span className="toolbar-title">{title}</span>
          <span className="spacer" />
        </header>
        <main id="main-content" className={`content${bleed ? ' content--bleed' : ''}`} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
