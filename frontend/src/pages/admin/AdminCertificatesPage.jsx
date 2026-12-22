import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/FormFields';
import { SeoHead } from '../../components/common/SeoHead';
import MediaPickerModal from '../../components/admin/MediaPickerModal';
import { formatDate } from '../../utils/format';

export default function AdminCertificatesPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [pickerOpen, setPickerOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    issuingOrganization: '',
    issueDate: '',
    credentialId: '',
    credentialUrl: '',
    description: '',
    file: { url: '', mediaId: null, mimeType: '', alt: '' },
  });

  const { data: items = [] } = useQuery({
    queryKey: ['admin', 'certificates'],
    queryFn: adminService.certificates.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'certificates'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'certificates'] });
  };

  const createMutation = useMutation({
    mutationFn: adminService.certificates.create,
    onSuccess: () => {
      invalidate();
      setForm({
        title: '',
        issuingOrganization: '',
        issueDate: '',
        credentialId: '',
        credentialUrl: '',
        description: '',
        file: { url: '', mediaId: null, mimeType: '', alt: '' },
      });
      toast.success('Certificate added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.certificates.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Certificate deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SeoHead title="Certificates — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Certifications</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Certificate Title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <Input
              label="Issuing Organization"
              required
              value={form.issuingOrganization}
              onChange={(e) => setForm((f) => ({ ...f, issuingOrganization: e.target.value }))}
            />
            <Input
              label="Issue Date"
              type="date"
              required
              value={form.issueDate}
              onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))}
            />
            <Input
              label="Credential ID (optional)"
              value={form.credentialId}
              onChange={(e) => setForm((f) => ({ ...f, credentialId: e.target.value }))}
            />
          </div>
          <Input
            label="Credential Verification URL (optional)"
            value={form.credentialUrl}
            onChange={(e) => setForm((f) => ({ ...f, credentialUrl: e.target.value }))}
          />
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
                Attach Certificate Image / PDF
              </Button>
              {form.file?.url && (
                <span className="font-mono text-xs text-accent-secondary">File attached</span>
              )}
            </div>
            <Button type="submit" isLoading={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              Add Certificate
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {items.map((cert) => (
          <Card key={cert._id} className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-text-primary">{cert.title}</h2>
              <p className="text-sm text-accent-secondary">{cert.issuingOrganization}</p>
              <p className="font-mono text-xs text-text-muted">{formatDate(cert.issueDate)}</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate(cert._id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </Card>
        ))}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        allowDocuments
        onClose={() => setPickerOpen(false)}
        onSelect={(media) =>
          setForm((f) => ({
            ...f,
            file: {
              url: media.url,
              mediaId: media._id,
              mimeType: media.mimeType,
              alt: media.alt || media.originalName,
            },
          }))
        }
      />
    </div>
  );
}
