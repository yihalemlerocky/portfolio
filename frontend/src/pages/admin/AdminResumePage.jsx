import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, EyeOff, FileText, Trash2, Upload } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { SeoHead } from '../../components/common/SeoHead';
import { formatBytes, formatDate } from '../../utils/format';

export default function AdminResumePage() {
  const [title, setTitle] = useState('Curriculum Vitae');
  const [progress, setProgress] = useState(0);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: resume, isLoading } = useQuery({
    queryKey: ['admin', 'resume'],
    queryFn: adminService.resume.get,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'resume'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'resume'] });
  };

  const uploadMutation = useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', title || 'Curriculum Vitae');
      return adminService.resume.upload(fd, setProgress);
    },
    onSuccess: () => {
      setProgress(0);
      invalidate();
      toast.success('Resume uploaded and active');
    },
    onError: (err) => {
      setProgress(0);
      toast.error(getApiErrorMessage(err));
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (isVisible) => adminService.resume.update({ isVisible }),
    onSuccess: () => {
      invalidate();
      toast.success('Resume visibility updated');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.resume.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Resume removed');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const apiBase = import.meta.env.VITE_API_URL || '/api';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SeoHead title="Resume / CV Management — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Resume / CV</h1>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-text-primary">
          Upload or Replace PDF Resume
        </h2>
        <Input
          label="Resume Display Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border-subtle bg-bg-primary px-6 py-10 text-center transition hover:border-accent-primary">
          <Upload className="mb-3 h-8 w-8 text-accent-primary" />
          <p className="text-sm font-medium text-text-primary">
            {uploadMutation.isPending ? `Uploading PDF (${progress}%)...` : 'Click to select PDF Resume'}
          </p>
          <p className="mt-1 text-xs text-text-muted">PDF only · Up to 10 MB</p>
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            disabled={uploadMutation.isPending}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadMutation.mutate(file);
            }}
          />
        </label>
      </Card>

      {!isLoading && resume && (
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-secondary/15 text-accent-secondary">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-text-primary">{resume.title}</p>
                <Badge variant={resume.isVisible ? 'success' : 'warning'}>
                  {resume.isVisible ? 'Publicly Visible' : 'Hidden'}
                </Badge>
              </div>
              <p className="font-mono text-xs text-text-muted">
                {resume.file?.originalName} · {formatBytes(resume.file?.bytes)} · Uploaded{' '}
                {formatDate(resume.uploadedAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`${apiBase.replace(/\/$/, '')}/resume/download`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-primary px-3 py-2 text-xs font-medium text-text-primary hover:border-accent-secondary"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => toggleMutation.mutate(!resume.isVisible)}
            >
              {resume.isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
