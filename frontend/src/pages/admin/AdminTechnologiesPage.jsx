import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/FormFields';
import { ConfirmDialog } from '../../components/common/Modals';
import { SeoHead } from '../../components/common/SeoHead';

export default function AdminTechnologiesPage() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('frontend');
  const [color, setColor] = useState('#8B5CF6');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: technologies = [], isLoading } = useQuery({
    queryKey: ['admin', 'technologies'],
    queryFn: adminService.technologies.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'technologies'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'project-filters'] });
  };

  const createMutation = useMutation({
    mutationFn: adminService.technologies.create,
    onSuccess: () => {
      invalidate();
      setName('');
      toast.success('Technology added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.technologies.remove,
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      toast.success('Technology deleted');
    },
    onError: (err) => {
      setDeleteTarget(null);
      toast.error(getApiErrorMessage(err));
    },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SeoHead title="Technologies — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Technologies</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            createMutation.mutate({ name, category, color });
          }}
          className="grid gap-4 sm:grid-cols-4"
        >
          <Input
            label="Name"
            required
            placeholder="e.g. React.js"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="language">Language</option>
            <option value="frontend">Frontend</option>
            <option value="backend">Backend</option>
            <option value="database">Database</option>
            <option value="devops">DevOps</option>
            <option value="tool">Tool</option>
            <option value="other">Other</option>
          </Select>
          <Input
            label="Accent Hex"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
          <div className="flex items-end">
            <Button type="submit" isLoading={createMutation.isPending} className="w-full">
              <Plus className="h-4 w-4" />
              Add Tech
            </Button>
          </div>
        </form>
      </Card>

      <Card className="divide-y divide-border-subtle/70 p-0">
        {isLoading ? (
          <p className="p-6 text-sm text-text-secondary">Loading technologies...</p>
        ) : technologies.length === 0 ? (
          <p className="p-6 text-sm text-text-muted">No technologies added yet.</p>
        ) : (
          technologies.map((tech) => (
            <div key={tech._id} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-3">
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: tech.color || '#8B5CF6' }}
                />
                <div>
                  <p className="font-semibold text-text-primary">{tech.name}</p>
                  <p className="font-mono text-xs text-text-muted">/{tech.slug}</p>
                </div>
                <Badge>{tech.category}</Badge>
              </div>
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(tech)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Technology"
        description={`Delete "${deleteTarget?.name}"? Technologies referenced by projects or experience cannot be deleted.`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
