import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Plus, Star, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/FormFields';
import { SeoHead } from '../../components/common/SeoHead';

export default function AdminSkillsPage() {
  const [catName, setCatName] = useState('');
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: '',
    yearsLabel: '',
    proficiency: '',
    isFeatured: false,
  });

  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: categories = [] } = useQuery({
    queryKey: ['admin', 'skill-categories'],
    queryFn: adminService.skillCategories.list,
  });

  const { data: skills = [] } = useQuery({
    queryKey: ['admin', 'skills'],
    queryFn: adminService.skills.list,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'skill-categories'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'skills'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['public', 'skills'] });
  };

  const createCatMutation = useMutation({
    mutationFn: adminService.skillCategories.create,
    onSuccess: () => {
      invalidate();
      setCatName('');
      toast.success('Skill category created');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteCatMutation = useMutation({
    mutationFn: adminService.skillCategories.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Skill category deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const createSkillMutation = useMutation({
    mutationFn: adminService.skills.create,
    onSuccess: () => {
      invalidate();
      setSkillForm({ name: '', category: '', yearsLabel: '', proficiency: '', isFeatured: false });
      toast.success('Skill added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const updateSkillMutation = useMutation({
    mutationFn: ({ id, payload }) => adminService.skills.update(id, payload),
    onSuccess: invalidate,
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteSkillMutation = useMutation({
    mutationFn: adminService.skills.remove,
    onSuccess: () => {
      invalidate();
      toast.success('Skill deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <SeoHead title="Skills Management — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">
        Skills &amp; Categories
      </h1>

      {/* Skill Categories */}
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-text-primary">Skill Categories</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!catName.trim()) return;
            createCatMutation.mutate({ name: catName });
          }}
          className="flex flex-wrap gap-3"
        >
          <div className="flex-1 min-w-[220px]">
            <Input
              placeholder="New category (e.g. Frontend Development)"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
            />
          </div>
          <Button type="submit" isLoading={createCatMutation.isPending}>
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span
              key={cat._id}
              className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-primary px-3 py-1.5 text-xs text-text-primary"
            >
              {cat.name}
              <button
                type="button"
                onClick={() => deleteCatMutation.mutate(cat._id)}
                className="text-text-muted hover:text-red-400"
                title="Delete category"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </Card>

      {/* Add Skill */}
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-text-primary">Add New Skill</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!skillForm.name.trim() || !skillForm.category) {
              toast.error('Please enter skill name and select a category');
              return;
            }
            createSkillMutation.mutate({
              name: skillForm.name,
              category: skillForm.category,
              yearsLabel: skillForm.yearsLabel,
              proficiency: skillForm.proficiency === '' ? null : Number(skillForm.proficiency),
              isFeatured: skillForm.isFeatured,
            });
          }}
          className="grid gap-4 sm:grid-cols-4"
        >
          <Input
            label="Skill Name"
            required
            placeholder="e.g. TypeScript"
            value={skillForm.name}
            onChange={(e) => setSkillForm((s) => ({ ...s, name: e.target.value }))}
          />
          <Select
            label="Category"
            required
            value={skillForm.category}
            onChange={(e) => setSkillForm((s) => ({ ...s, category: e.target.value }))}
          >
            <option value="">Select category...</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </Select>
          <Input
            label="Experience Label (optional)"
            placeholder="e.g. 3+ years"
            value={skillForm.yearsLabel}
            onChange={(e) => setSkillForm((s) => ({ ...s, yearsLabel: e.target.value }))}
          />
          <Input
            label="Proficiency % (optional)"
            type="number"
            min="0"
            max="100"
            placeholder="Leave blank to hide"
            value={skillForm.proficiency}
            onChange={(e) => setSkillForm((s) => ({ ...s, proficiency: e.target.value }))}
          />
          <div className="sm:col-span-4 flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={skillForm.isFeatured}
                onChange={(e) => setSkillForm((s) => ({ ...s, isFeatured: e.target.checked }))}
              />
              Feature this skill
            </label>
            <Button type="submit" isLoading={createSkillMutation.isPending}>
              <Plus className="h-4 w-4" />
              Add Skill
            </Button>
          </div>
        </form>
      </Card>

      {/* Skills List */}
      <Card className="divide-y divide-border-subtle/70 p-0">
        {skills.map((skill) => (
          <div key={skill._id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-text-primary">{skill.name}</p>
                {skill.category?.name && <Badge>{skill.category.name}</Badge>}
                {skill.yearsLabel && <Badge variant="cyan">{skill.yearsLabel}</Badge>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                title="Toggle featured"
                onClick={() =>
                  updateSkillMutation.mutate({
                    id: skill._id,
                    payload: { isFeatured: !skill.isFeatured },
                  })
                }
                className={`rounded-lg p-2 ${skill.isFeatured ? 'text-amber-400' : 'text-text-muted'}`}
              >
                <Star className={`h-4 w-4 ${skill.isFeatured ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                title="Toggle visibility"
                onClick={() =>
                  updateSkillMutation.mutate({
                    id: skill._id,
                    payload: { isVisible: !skill.isVisible },
                  })
                }
                className="rounded-lg p-2 text-text-secondary hover:text-text-primary"
              >
                {skill.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-text-muted" />}
              </button>
              <Button variant="danger" size="sm" onClick={() => deleteSkillMutation.mutate(skill._id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        {skills.length === 0 && <p className="p-6 text-sm text-text-muted">No skills added yet.</p>}
      </Card>
    </div>
  );
}
