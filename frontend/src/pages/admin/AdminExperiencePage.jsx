import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { SeoHead } from '../../components/common/SeoHead';
import { formatDateRange } from '../../utils/format';

export default function AdminExperiencePage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [form, setForm] = useState({
    position: '',
    companyName: '',
    employmentType: 'full_time',
    location: '',
    locationType: 'remote',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    responsibilitiesText: '',
    achievementsText: '',
  });

  const { data: items = [] } = useQuery({
    queryKey: ['admin', 'experience'],
    queryFn: adminService.experience.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'experience'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'experience'] });
  };

  const createMutation = useMutation({
    mutationFn: adminService.experience.create,
    onSuccess: () => {
      invalidate();
      setForm({
        position: '',
        companyName: '',
        employmentType: 'full_time',
        location: '',
        locationType: 'remote',
        startDate: '',
        endDate: '',
        isCurrent: false,
        description: '',
        responsibilitiesText: '',
        achievementsText: '',
      });
      toast.success('Experience added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.experience.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Experience deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SeoHead title="Experience Management — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Work Experience</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              position: form.position,
              companyName: form.companyName,
              employmentType: form.employmentType,
              location: form.location,
              locationType: form.locationType,
              startDate: form.startDate,
              endDate: form.isCurrent || !form.endDate ? null : form.endDate,
              isCurrent: form.isCurrent,
              description: form.description,
              responsibilities: form.responsibilitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
              achievements: form.achievementsText.split('\n').map((s) => s.trim()).filter(Boolean),
            });
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Position / Title"
              required
              value={form.position}
              onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
            />
            <Input
              label="Company / Organization"
              required
              value={form.companyName}
              onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
            />
            <Select
              label="Employment Type"
              value={form.employmentType}
              onChange={(e) => setForm((f) => ({ ...f, employmentType: e.target.value }))}
            >
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="internship">Internship</option>
              <option value="freelance">Freelance</option>
              <option value="contract">Contract</option>
              <option value="volunteer">Volunteer</option>
            </Select>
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
            Currently working here
          </label>

          <Textarea
            label="Role Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              label="Responsibilities (one per line)"
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm((f) => ({ ...f, responsibilitiesText: e.target.value }))}
            />
            <Textarea
              label="Key Achievements (one per line)"
              rows={3}
              value={form.achievementsText}
              onChange={(e) => setForm((f) => ({ ...f, achievementsText: e.target.value }))}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" isLoading={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              Add Experience
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {items.map((exp) => (
          <Card key={exp._id} className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-text-primary">{exp.position}</h2>
                {exp.isCurrent && <Badge variant="success">Current</Badge>}
              </div>
              <p className="text-sm text-accent-secondary">{exp.companyName}</p>
              <p className="font-mono text-xs text-text-muted">
                {formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate(exp._id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
