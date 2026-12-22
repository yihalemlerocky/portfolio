import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUp,
  Download,
  Github,
  Linkedin,
  Menu,
  Terminal,
  Twitter,
  Globe,
  X,
} from 'lucide-react';
import { publicService } from '../services/public.service';

const DEFAULT_NAV = [
  { label: 'Home', path: '/', isVisible: true },
  { label: 'About', path: '/about', isVisible: true },
  { label: 'Skills', path: '/skills', isVisible: true },
  { label: 'Projects', path: '/projects', isVisible: true },
  { label: 'Education', path: '/education', isVisible: true },
  { label: 'Contact', path: '/contact', isVisible: true },
];

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['public', 'settings'],
    queryFn: publicService.getSettings,
  });

  const { data: profile } = useQuery({
    queryKey: ['public', 'profile'],
    queryFn: publicService.getProfile,
  });

  const { data: resume } = useQuery({
    queryKey: ['public', 'resume'],
    queryFn: publicService.getResume,
  });

  const configuredNavLinks = settings?.navigationLinks?.length ? settings.navigationLinks : DEFAULT_NAV;
  const navigationWithEducation = configuredNavLinks.some((item) => item.path === '/education')
    ? configuredNavLinks
    : [...configuredNavLinks, DEFAULT_NAV.find((item) => item.path === '/education')];

  const navLinks = navigationWithEducation
    .filter((item) => item.path !== '/experience')
    .filter((item) => item.path === '/education' || item.isVisible !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const brandName = settings?.websiteName || profile?.fullName || 'DEV.FOLIO';
  const socialLinks = {
    ...(profile?.socialLinks || {}),
    ...(settings?.socialLinks || {}),
  };

  const apiBase = import.meta.env.VITE_API_URL || '/api';
  const resumeDownloadHref = `${apiBase.replace(/\/$/, '')}/resume/download`;

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary text-text-primary">
      <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-bg-primary/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-text-primary"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent-primary/40 bg-accent-primary/15 text-accent-primary shadow-glow">
              <Terminal className="h-4 w-4" />
            </span>
            <span>{brandName}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-accent-primary/15 text-accent-secondary'
                      : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {resume && (
              <a
                href={resumeDownloadHref}
                className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-text-primary transition hover:border-accent-secondary/60 hover:text-accent-secondary"
              >
                <Download className="h-3.5 w-3.5" />
                Resume
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-bg-card p-2 text-text-primary md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-border-subtle bg-bg-secondary px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-accent-primary/15 text-accent-secondary'
                        : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {resume && (
                <a
                  href={resumeDownloadHref}
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-accent-secondary/40 bg-accent-secondary/10 px-4 py-2.5 text-sm font-medium text-accent-secondary"
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border-subtle bg-bg-secondary/70">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="font-display text-lg font-bold text-text-primary">{brandName}</p>
              <p className="mt-1 text-sm text-text-secondary">
                {profile?.professionalTitle || 'Full-Stack Software Engineer'}
              </p>
              {settings?.footerText && (
                <p className="mt-2 max-w-md text-xs text-text-muted">{settings.footerText}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {navLinks.slice(0, 5).map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="text-sm text-text-secondary transition hover:text-text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {socialLinks.github && (
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="rounded-xl border border-border-subtle bg-bg-card p-2.5 text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="rounded-xl border border-border-subtle bg-bg-card p-2.5 text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {socialLinks.twitter && (
                <a
                  href={socialLinks.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="rounded-xl border border-border-subtle bg-bg-card p-2.5 text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {socialLinks.website && (
                <a
                  href={socialLinks.website}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Website"
                  className="rounded-xl border border-border-subtle bg-bg-card p-2.5 text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                className="rounded-xl border border-border-subtle bg-bg-card p-2.5 text-text-secondary transition hover:border-accent-secondary/60 hover:text-accent-secondary"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 border-t border-border-subtle/60 pt-6 text-center text-xs text-text-muted sm:text-left">
            {settings?.copyrightText ||
              `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`}
          </div>
        </div>
      </footer>
    </div>
  );
}
