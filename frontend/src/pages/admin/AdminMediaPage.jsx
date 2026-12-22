import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Image as ImageIcon, Search, Trash2, Upload } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/Modals';
import { EmptyState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { formatBytes, resolveMediaUrl } from '../../utils/format';

export default function AdminMediaPage() {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('');
  const [progress, setProgress] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin', 'media', { search, kind }],
    queryFn: () => adminService.media.list({ search: search || undefined, kind: kind || undefined }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'media'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
  };

  const uploadMutation = useMutation({
    mutationFn: (files) =>
      adminService.media.upload(files, { allowDocuments: true, onProgress: setProgress }),
    onSuccess: () => {
      setProgress(0);
      invalidate();
      toast.success('Media uploaded');
    },
    onError: (err) => {
      setProgress(0);
      toast.error(getApiErrorMessage(err));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.media.remove,
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      toast.success('Media deleted');
    },
    onError: (err) => {
      setDeleteTarget(null);
      toast.error(getApiErrorMessage(err));
    },
  });

  const copyUrl = (url) => {
    const full = resolveMediaUrl(url);
    navigator.clipboard?.writeText(full);
    toast.success('Media URL copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Media Library — CMS Studio" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-text-primary">Media Library</h1>
          <p className="text-sm text-text-secondary">
            Upload, preview, reuse, and safely manage images and PDFs across your portfolio.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-accent-primary-hover">
          <Upload className="h-4 w-4" />
          {uploadMutation.isPending ? `Uploading ${progress}%` : 'Upload Files'}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="hidden"
            disabled={uploadMutation.isPending}
            onChange={(e) => {
              if (e.target.files?.length) uploadMutation.mutate(e.target.files);
            }}
          />
        </label>
      </div>

      <Card className="grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media by filename..."
            className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2.5 pl-10 pr-4 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
          />
        </div>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="rounded-xl border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
        >
          <option value="">All File Types</option>
          <option value="image">Images</option>
          <option value="document">Documents (PDF)</option>
        </select>
      </Card>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No media files uploaded"
          description="Upload project screenshots, profile photos, logos, or certificates."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <Card key={item._id} className="flex flex-col overflow-hidden p-0">
              <div className="aspect-video w-full bg-bg-secondary">
                {item.kind === 'image' ? (
                  <img
                    src={resolveMediaUrl(item.url)}
                    alt={item.alt || item.originalName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-mono text-xs text-accent-secondary">
                    PDF DOCUMENT
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="truncate text-sm font-semibold text-text-primary">
                    {item.originalName}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge>{item.kind}</Badge>
                    <span className="font-mono text-[11px] text-text-muted">
                      {formatBytes(item.bytes)}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => copyUrl(item.url)}>
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File"
        description={`Delete "${deleteTarget?.originalName}"? Files referenced by active projects, profile, or resume are protected from deletion.`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
