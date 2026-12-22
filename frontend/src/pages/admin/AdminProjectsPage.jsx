import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Copy,
  Edit,
  Eye,
  FolderGit2,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/Modals';
import { EmptyState, ErrorState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { formatDate, resolveMediaUrl } from '../../utils/format';

export default function AdminProjectsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'projects', { search, status, page }],
    queryFn: () =>
      adminService.projects.list({
        page,
        limit: 10,
        search: search || undefined,
        status: status || undefined,
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'projects'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'featured-projects'] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, publicationStatus }) =>
      adminService.projects.updateStatus(id, publicationStatus),
    onSuccess: (res) => {
      invalidate();
      toast.success(`Project status updated to ${res.publicationStatus}`);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const featureMutation = useMutation({
    mutationFn: ({ id, isFeatured }) => adminService.projects.update(id, { isFeatured }),
    onSuccess: (res) => {
      invalidate();
      toast.success(res.isFeatured ? 'Project marked as featured' : 'Removed from featured');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const duplicateMutation = useMutation({
    mutationFn: adminService.projects.duplicate,
    onSuccess: () => {
      invalidate();
      toast.success('Project duplicated as draft');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.projects.remove,
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      toast.success('Project deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const projects = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1 };

  return (
    <div className="space-y-6">
      <SeoHead title="Manage Projects — CMS Studio" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-text-primary">Projects</h1>
          <p className="text-sm text-text-secondary">
            Create, edit, publish, archive, or feature projects on your public portfolio.
          </p>
        </div>

        <Link
          to="/admin/projects/create"
          className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-accent-primary-hover"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search projects..."
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2.5 pl-10 pr-4 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </Card>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No projects found"
          description="Create your first project to showcase on your portfolio."
          action={
            <Link
              to="/admin/projects/create"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-bg-secondary text-xs uppercase tracking-wider text-text-muted">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Updated</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {projects.map((proj) => {
                  const thumb = resolveMediaUrl(proj.thumbnail?.url);
                  return (
                    <tr key={proj._id} className="hover:bg-bg-elevated/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-bg-primary">
                            {thumb ? (
                              <img src={thumb} alt={proj.title} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full items-center justify-center font-mono text-[10px] text-text-muted">
                                IMG
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-text-primary">{proj.title}</p>
                            <p className="font-mono text-xs text-text-muted">/{proj.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-text-secondary">
                        {proj.category?.name || '—'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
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
                          {proj.isFeatured && <Badge variant="violet">Featured</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-text-muted">
                        {formatDate(proj.updatedAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {proj.publicationStatus === 'published' && (
                            <Link
                              to={`/projects/${proj.slug}`}
                              target="_blank"
                              title="View live"
                              className="rounded-lg p-2 text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                          )}
                          <button
                            type="button"
                            title={proj.isFeatured ? 'Unfeature' : 'Feature on homepage'}
                            onClick={() =>
                              featureMutation.mutate({ id: proj._id, isFeatured: !proj.isFeatured })
                            }
                            className={`rounded-lg p-2 hover:bg-bg-elevated ${
                              proj.isFeatured ? 'text-amber-400' : 'text-text-secondary'
                            }`}
                          >
                            <Star className={`h-4 w-4 ${proj.isFeatured ? 'fill-current' : ''}`} />
                          </button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              statusMutation.mutate({
                                id: proj._id,
                                publicationStatus:
                                  proj.publicationStatus === 'published' ? 'draft' : 'published',
                              })
                            }
                          >
                            {proj.publicationStatus === 'published' ? 'Unpublish' : 'Publish'}
                          </Button>
                          <Link
                            to={`/admin/projects/${proj._id}/edit`}
                            title="Edit"
                            className="rounded-lg p-2 text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            title="Duplicate as draft"
                            onClick={() => duplicateMutation.mutate(proj._id)}
                            className="rounded-lg p-2 text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete project"
                            onClick={() => setDeleteTarget(proj)}
                            className="rounded-lg p-2 text-red-400 hover:bg-red-500/15"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border-subtle px-5 py-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="font-mono text-xs text-text-secondary">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Project"
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
