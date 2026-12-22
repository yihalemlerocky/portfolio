import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Image as ImageIcon, Search, Upload, X } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../common/Button';
import { formatBytes, resolveMediaUrl } from '../../utils/format';

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
  allowDocuments = false,
  title = 'Select or Upload Media',
}) {
  const [search, setSearch] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin', 'media', { allowDocuments, search }],
    queryFn: () =>
      adminService.media.list({
        kind: allowDocuments ? '' : 'image',
        search: search || undefined,
      }),
    enabled: open,
  });

  const uploadMutation = useMutation({
    mutationFn: (files) =>
      adminService.media.upload(files, {
        allowDocuments,
        onProgress: setUploadProgress,
      }),
    onSuccess: (uploaded) => {
      setUploadProgress(0);
      queryClient.invalidateQueries({ queryKey: ['admin', 'media'] });
      toast.success('File uploaded successfully');
      const first = Array.isArray(uploaded) ? uploaded[0] : uploaded;
      if (first) {
        onSelect(first);
        onClose();
      }
    },
    onError: (err) => {
      setUploadProgress(0);
      toast.error(getApiErrorMessage(err));
    },
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-card shadow-card">
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <h2 className="font-display text-lg font-bold text-text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-bg-secondary px-6 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search uploaded media..."
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 pl-9 pr-3 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent-primary px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:bg-accent-primary-hover">
            <Upload className="h-4 w-4" />
            {uploadMutation.isPending ? `Uploading ${uploadProgress}%` : 'Upload New'}
            <input
              type="file"
              accept={allowDocuments ? 'image/jpeg,image/png,image/webp,application/pdf' : 'image/jpeg,image/png,image/webp'}
              className="hidden"
              disabled={uploadMutation.isPending}
              onChange={(e) => {
                if (e.target.files?.length) {
                  uploadMutation.mutate(e.target.files);
                }
              }}
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <p className="text-center text-sm text-text-secondary">Loading media...</p>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              <ImageIcon className="mx-auto mb-2 h-8 w-8 opacity-60" />
              No matching media files yet. Upload one above.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-bg-primary text-left transition hover:border-accent-primary"
                >
                  <div className="relative aspect-video w-full bg-bg-secondary">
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
                    <span className="absolute right-2 top-2 hidden rounded-full bg-accent-primary p-1 text-white group-hover:block">
                      <Check className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-text-primary">
                      {item.originalName}
                    </p>
                    <p className="font-mono text-[10px] text-text-muted">{formatBytes(item.bytes)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border-subtle px-6 py-3 text-right">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
