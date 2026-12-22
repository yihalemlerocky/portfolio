import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { ConfirmDialog } from '../../components/common/Modals';
import { SeoHead } from '../../components/common/SeoHead';

export default function AdminCategoriesPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminService.categories.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'project-filters'] });
  };

  const createMutation = useMutation({
    mutationFn: adminService.categories.create,
    onSuccess: () => {
      invalidate();
      setName('');
      setDescription('');
      toast.success('Category added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.categories.remove,
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      toast.success('Category deleted');
    },
    onError: (err) => {
      setDeleteTarget(null);
      toast.error(getApiErrorMessage(err));
    },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SeoHead title="Categories — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Project Categories</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            createMutation.mutate({ name, description });
          }}
          className="grid gap-4 sm:grid-cols-3"
        >
          <Input
            label="Category Name"
            required
            placeholder="e.g. Full-Stack Web"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Short Description"
            placeholder="Optional description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex items-end">
            <Button type="submit" isLoading={createMutation.isPending} className="w-full">
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          </div>
        </form>
      </Card>

      <Card className="divide-y divide-border-subtle/70 p-0">
        {isLoading ? (
          <p className="p-6 text-sm text-text-secondary">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-sm text-text-muted">No categories yet.</p>
        ) : (
          categories.map((cat) => (
            <div key={cat._id} className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="font-semibold text-text-primary">{cat.name}</p>
                <p className="font-mono text-xs text-text-muted">/{cat.slug}</p>
              </div>
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(cat)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Categories referenced by existing projects cannot be deleted.`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
