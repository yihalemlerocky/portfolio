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
import { formatDateRange } from '../../utils/format';

export default function AdminEducationPage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [form, setForm] = useState({
    institutionName: '',
    degree: '',
    fieldOfStudy: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    achievementsText: '',
  });

  const { data: items = [] } = useQuery({
    queryKey: ['admin', 'education'],
    queryFn: adminService.education.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'education'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'education'] });
  };

  const createMutation = useMutation({
    mutationFn: adminService.education.create,
    onSuccess: () => {
      invalidate();
      setForm({
        institutionName: '',
        degree: '',
        fieldOfStudy: '',
        location: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        description: '',
        achievementsText: '',
      });
      toast.success('Education record added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.education.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Education record deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SeoHead title="Education Management — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Education</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              institutionName: form.institutionName,
              degree: form.degree,
              fieldOfStudy: form.fieldOfStudy,
              location: form.location,
              startDate: form.startDate,
              endDate: form.isCurrent || !form.endDate ? null : form.endDate,
              isCurrent: form.isCurrent,
              description: form.description,
              achievements: form.achievementsText.split('\n').map((s) => s.trim()).filter(Boolean),
            });
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Institution Name"
              required
              value={form.institutionName}
              onChange={(e) => setForm((f) => ({ ...f, institutionName: e.target.value }))}
            />
            <Input
              label="Degree"
              required
              value={form.degree}
              onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))}
            />
            <Input
              label="Field of Study"
              value={form.fieldOfStudy}
              onChange={(e) => setForm((f) => ({ ...f, fieldOfStudy: e.target.value }))}
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
            <Input
              label="Start Date"
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
            />
            <Input
              label="End Date"
              type="date"
              disabled={form.isCurrent}
              value={form.endDate}
              onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-text-primary">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(e) => setForm((f) => ({ ...f, isCurrent: e.target.checked }))}
            />
            Currently studying here
          </label>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Textarea
            label="Achievements (one per line)"
            rows={2}
            value={form.achievementsText}
            onChange={(e) => setForm((f) => ({ ...f, achievementsText: e.target.value }))}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              Add Education
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {items.map((edu) => (
          <Card key={edu._id} className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-text-primary">{edu.degree}</h2>
              <p className="text-sm text-accent-secondary">{edu.institutionName}</p>
              <p className="font-mono text-xs text-text-muted">
                {formatDateRange(edu.startDate, edu.endDate, edu.isCurrent)}
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate(edu._id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
