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
import { formatDate } from '../../utils/format';

export default function AdminAchievementsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    organization: '',
    date: '',
    description: '',
  });

  const { data: items = [] } = useQuery({
    queryKey: ['admin', 'achievements'],
    queryFn: adminService.achievements.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'achievements'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'achievements'] });
  };

  const createMutation = useMutation({
    mutationFn: adminService.achievements.create,
    onSuccess: () => {
      invalidate();
      setForm({ title: '', organization: '', date: '', description: '' });
      toast.success('Achievement added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.achievements.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Achievement deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SeoHead title="Achievements — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Achievements</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Achievement Title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <Input
              label="Organization"
              required
              value={form.organization}
              onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
            />
            <Input
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              Add Achievement
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item._id} className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-text-primary">{item.title}</h2>
              <p className="text-sm text-accent-secondary">
                {item.organization} · {formatDate(item.date)}
              </p>
              {item.description && (
                <p className="mt-1 text-sm text-text-secondary">{item.description}</p>
              )}
            </div>
            <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate(item._id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
