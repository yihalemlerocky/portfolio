import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  Briefcase,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  Mail,
  Plus,
  Star,
} from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { ErrorState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { formatDate } from '../../utils/format';

export default function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminService.getDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return <ErrorState onRetry={refetch} />;
  }

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Projects', value: stats.totalProjects ?? 0, sub: `${stats.publishedProjects ?? 0} published · ${stats.draftProjects ?? 0} drafts`, icon: FolderGit2, color: 'text-accent-primary' },
    { label: 'Featured Projects', value: stats.featuredProjects ?? 0, sub: 'Shown on homepage', icon: Star, color: 'text-amber-400' },
    { label: 'Unread Messages', value: stats.unreadMessages ?? 0, sub: 'Visitor contact inbox', icon: Mail, color: 'text-accent-secondary' },
    { label: 'Total Skills', value: stats.totalSkills ?? 0, sub: `${stats.totalMedia ?? 0} media assets`, icon: Layers, color: 'text-emerald-400' },
    { label: 'Experiences', value: stats.totalExperiences ?? 0, sub: 'Timeline entries', icon: Briefcase, color: 'text-violet-300' },
    { label: 'Education', value: stats.totalEducation ?? 0, sub: 'Academic records', icon: GraduationCap, color: 'text-cyan-300' },
    { label: 'Certificates', value: stats.totalCertificates ?? 0, sub: 'Verified credentials', icon: Award, color: 'text-pink-300' },
  ];

  return (
    <div className="space-y-8">
      <SeoHead title="Dashboard — CMS Studio" />

      {/* Welcome Hero Banner (Kaleido-inspired) */}
      <div className="relative overflow-hidden rounded-2xl border border-accent-primary/35 bg-gradient-to-r from-accent-primary/20 via-bg-card to-accent-secondary/15 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent-secondary">
              Content Management Overview
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-text-primary sm:text-3xl">
              Manage your portfolio in one place
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              All metrics below are live from MongoDB. Published updates appear immediately on your public site.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/projects/create"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-accent-primary-hover"
            >
              <Plus className="h-4 w-4" />
              New Project
            </Link>
            <Link
              to="/admin/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-4 py-2.5 text-sm font-medium text-text-primary hover:border-accent-secondary/60"
            >
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Real Database Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-text-secondary">{item.label}</p>
                <div className={`rounded-xl border border-border-subtle bg-bg-primary p-2 ${item.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-text-primary">{item.value}</p>
              <p className="mt-1 text-xs text-text-muted">{item.sub}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Projects */}
        <Card className="lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-text-primary">Recent Projects</h2>
            <Link to="/admin/projects" className="text-xs font-medium text-accent-secondary hover:underline">
              Manage all
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recentProjects || []).map((proj) => (
              <Link
                key={proj._id}
                to={`/admin/projects/${proj._id}/edit`}
                className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-primary p-3.5 transition hover:border-accent-primary/50"
              >
                <div>
                  <p className="text-sm font-semibold text-text-primary">{proj.title}</p>
                  <p className="font-mono text-[11px] text-text-muted">/{proj.slug}</p>
                </div>
                <Badge
                  variant={
                    proj.publicationStatus === 'published'
                      ? 'success'
                      : proj.publicationStatus === 'draft'
                        ? 'warning'
                        : 'default'
                  }
                >
                  {proj.publicationStatus}
                </Badge>
              </Link>
            ))}
            {(!data?.recentProjects || data.recentProjects.length === 0) && (
              <p className="text-sm text-text-muted">No projects created yet.</p>
            )}
          </div>
        </Card>

        {/* Recent Messages */}
        <Card className="lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-text-primary">Recent Messages</h2>
            <Link to="/admin/messages" className="text-xs font-medium text-accent-secondary hover:underline">
              Open inbox
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recentMessages || []).map((msg) => (
              <Link
                key={msg._id}
                to="/admin/messages"
                className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-primary p-3.5 transition hover:border-accent-secondary/50"
              >
                <div className="min-w-0 pr-3">
                  <p className="truncate text-sm font-semibold text-text-primary">{msg.subject}</p>
                  <p className="truncate text-xs text-text-secondary">
                    {msg.fullName} · {msg.email}
                  </p>
                </div>
                <Badge variant={msg.status === 'unread' ? 'cyan' : 'default'}>{msg.status}</Badge>
              </Link>
            ))}
            {(!data?.recentMessages || data.recentMessages.length === 0) && (
              <p className="text-sm text-text-muted">No contact messages yet.</p>
            )}
          </div>
        </Card>
      </div>

      {/* Activity Log */}
      <Card>
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-accent-primary" />
          <h2 className="font-display text-lg font-bold text-text-primary">Recent Activity</h2>
        </div>
        <div className="divide-y divide-border-subtle/60">
          {(data?.recentActivity || []).map((log) => (
            <div key={log._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <div className="flex items-center gap-2.5">
                <Badge variant="violet">{log.action}</Badge>
                <span className="text-text-primary">{log.summary}</span>
              </div>
              <span className="font-mono text-xs text-text-muted">
                {formatDate(log.createdAt, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
          {(!data?.recentActivity || data.recentActivity.length === 0) && (
            <p className="py-3 text-sm text-text-muted">No activity recorded yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
