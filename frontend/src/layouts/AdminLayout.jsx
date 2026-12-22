import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Tags,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Profile', to: '/admin/profile', icon: User },
  { label: 'Projects', to: '/admin/projects', icon: FolderGit2 },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
  { label: 'Technologies', to: '/admin/technologies', icon: Cpu },
  { label: 'Skills', to: '/admin/skills', icon: Layers },
  { label: 'Experience', to: '/admin/experience', icon: Briefcase },
  { label: 'Education', to: '/admin/education', icon: GraduationCap },
  { label: 'Certificates', to: '/admin/certificates', icon: Award },
  { label: 'Achievements', to: '/admin/achievements', icon: Trophy },
  { label: 'Resume', to: '/admin/resume', icon: FileText },
  { label: 'Media Library', to: '/admin/media', icon: ImageIcon },
  { label: 'Messages', to: '/admin/messages', icon: Mail },
  { label: 'Website Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out securely');
    navigate('/admin/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border-subtle px-5">
        <Link to="/admin/dashboard" className="font-display text-lg font-bold text-text-primary">
          CMS <span className="text-accent-primary">Studio</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-text-secondary hover:text-text-primary lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-accent-primary/20 text-white shadow-glow border border-accent-primary/35'
                    : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border-subtle p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/15"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg-primary text-text-primary">
      <aside className="hidden w-64 shrink-0 border-r border-border-subtle bg-bg-secondary lg:block">
        {SidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 border-r border-border-subtle bg-bg-secondary">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-bg-primary/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-xl border border-border-subtle bg-bg-card p-2 text-text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-mono text-xs uppercase tracking-wider text-accent-secondary">
              Private Admin Workspace
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-card px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:border-accent-secondary/60 hover:text-text-primary"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-text-primary">{admin?.name}</p>
              <p className="text-[11px] text-text-muted">{admin?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
