import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen, Compass, FlaskConical, Home, LayoutTemplate,
  Library, Menu, Moon, Briefcase, Settings, Sun, Trophy, X, ChevronLeft, ChevronRight, Network
} from 'lucide-react';
import { useTheme } from './theme';
import styles from './AppShell.module.css';

interface NavItemDef {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
}

const NAV_GROUPS: Array<{ group?: string; items: NavItemDef[] }> = [
  {
    items: [
      { label: 'Home', to: '/', icon: Home },
    ],
  },
  {
    group: 'Learn',
    items: [
      { label: 'Learn', to: '/learn', icon: BookOpen },
      { label: 'Encyclopedia', to: '/encyclopedia', icon: Library },
      { label: 'Explore', to: '/explore', icon: Compass },
    ],
  },
  {
    group: 'Design',
    items: [
      { label: 'Org Studio', to: '/studio', icon: LayoutTemplate },
      { label: 'Simulation Lab', to: '/simulation', icon: FlaskConical },
      { label: 'Challenges', to: '/challenges', icon: Trophy },
      { label: 'Case Studies', to: '/cases', icon: Network },
    ],
  },
  {
    group: 'Personal',
    items: [
      { label: 'My Work', to: '/work', icon: Briefcase },
    ],
  },
];

export function AppShell() {
  const { resolved, setPreference } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  useEffect(() => {
    const media = window.matchMedia('(max-width: 820px)');
    const update = () => setIsNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      mobileButtonRef.current?.focus();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  function toggleTheme() {
    setPreference(resolved === 'light' ? 'dark' : 'light');
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className={styles.shell}>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Mobile overlay */}
      <div
        className={styles.mobileOverlay}
        data-visible={mobileOpen}
        onClick={closeMobile}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <nav
        id="main-navigation"
        className={styles.sidebar}
        data-collapsed={collapsed}
        data-mobile-open={mobileOpen}
        aria-label="Main navigation"
        inert={isNarrow && !mobileOpen ? true : undefined}
      >
        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandMark} aria-hidden="true">
            <svg className={styles.brandMarkSvg} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="4" r="2" />
              <circle cx="4" cy="14" r="2" />
              <circle cx="14" cy="14" r="2" />
              <line x1="9" y1="6" x2="4" y2="12" />
              <line x1="9" y1="6" x2="14" y2="12" />
            </svg>
          </div>
          {!collapsed && (
            <div className={styles.brandText}>
              <div className={styles.brandName}>Org Design Lab</div>
              <div className={styles.brandSub}>IT Management</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className={styles.nav}>
          {NAV_GROUPS.map((group, gi) => (
            <div key={gi}>
              {group.group && !collapsed && (
                <div className={styles.navGroupLabel} aria-hidden="true">{group.group}</div>
              )}
              {group.items.map(item => {
                const Icon = item.icon;
                const isHome = item.to === '/';
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={isHome}
                    className={styles.navItem}
                    onClick={closeMobile}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                  >
                    <Icon className={styles.navItemIcon} size={18} aria-hidden="true" />
                    {!collapsed && <span className={styles.navItemLabel}>{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom utilities */}
        <div className={styles.navBottom}>
          <NavLink
            to="/settings"
            className={styles.navItem}
            onClick={closeMobile}
            title={collapsed ? 'Settings' : undefined}
          >
            <Settings className={styles.navItemIcon} size={18} aria-hidden="true" />
            {!collapsed && <span className={styles.navItemLabel}>Settings</span>}
          </NavLink>
          <button
            className={styles.collapseButton}
            onClick={() => setCollapsed(c => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed
              ? <ChevronRight size={14} aria-hidden="true" />
              : <ChevronLeft size={14} aria-hidden="true" />
            }
          </button>
        </div>
      </nav>

      {/* Main region */}
      <div className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <MobileMenuButton
              buttonRef={mobileButtonRef}
              onClick={() => {
                setCollapsed(false);
                setMobileOpen(open => !open);
              }}
              isOpen={mobileOpen}
            />
            <span style={{ fontSize: 14, fontWeight: 550, color: 'var(--text)' }}>{pageTitle}</span>
          </div>
          <div className={styles.topbarRight}>
            <button
              className={styles.themeToggle}
              onClick={toggleTheme}
              aria-label={`Switch to ${resolved === 'light' ? 'dark' : 'light'} theme`}
              title={`Switch to ${resolved === 'light' ? 'dark' : 'light'} theme`}
            >
              {resolved === 'light'
                ? <Moon size={16} aria-hidden="true" />
                : <Sun size={16} aria-hidden="true" />
              }
            </button>
          </div>
        </header>

        {/* Page content */}
        <main id="main-content" className={styles.pageContent} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function MobileMenuButton({ buttonRef, onClick, isOpen }: { buttonRef: React.RefObject<HTMLButtonElement | null>; onClick: () => void; isOpen: boolean }) {
  return (
    <div className={styles.mobileBtnWrap}>
      <button
        ref={buttonRef}
        className={styles.themeToggle}
        onClick={onClick}
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isOpen}
        aria-controls="main-navigation"
      >
        {isOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}

function getPageTitle(pathname: string): string {
  const map: Record<string, string> = {
    '/': 'Home',
    '/learn': 'Learn',
    '/encyclopedia': 'Encyclopedia',
    '/explore': 'Explore Frameworks',
    '/studio': 'Org Studio',
    '/simulation': 'Simulation Lab',
    '/challenges': 'Challenges',
    '/cases': 'Case Studies',
    '/work': 'My Work',
    '/settings': 'Settings',
  };
  for (const [prefix, title] of Object.entries(map)) {
    if (pathname === prefix || (prefix !== '/' && pathname.startsWith(prefix + '/'))) {
      return title;
    }
  }
  return 'Org Design Lab';
}
