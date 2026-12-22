import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowLeft, ArrowUp, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import MediaPickerModal from '../../components/admin/MediaPickerModal';
import { resolveMediaUrl } from '../../utils/format';

export default function AdminProjectFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [pickerMode, setPickerMode] = useState(null); // 'thumbnail' | 'coverImage' | 'gallery'

  const { data: project, isLoading: loadingProject } = useQuery({
    queryKey: ['admin', 'project', id],
    queryFn: () => adminService.projects.getById(id),
    enabled: isEditing,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminService.categories.list,
  });

  const { data: technologies = [] } = useQuery({
    queryKey: ['admin', 'technologies'],
    queryFn: adminService.technologies.list,
  });

  const [form, setForm] = useState({
    title: '',
    slug: '',
    shortDescription: '',
    fullDescription: '',
    category: '',
    technologies: [],
    thumbnail: { url: '', mediaId: null, alt: '' },
    coverImage: { url: '', mediaId: null, alt: '' },
    gallery: [],
    featuresText: '',
    problemStatement: '',
    solution: '',
    role: '',
    challenges: '',
    implementation: '',
    lessonsLearned: '',
    githubUrl: '',
    frontendGithubUrl: '',
    backendGithubUrl: '',
    liveDemoUrl: '',
    documentationUrl: '',
    videoUrl: '',
    startDate: '',
    completionDate: '',
    projectStatus: 'completed',
    publicationStatus: 'draft',
    isFeatured: false,
    displayOrder: 0,
  });

  useEffect(() => {
    if (!project) return;
    setForm({
      title: project.title || '',
      slug: project.slug || '',
      shortDescription: project.shortDescription || '',
      fullDescription: project.fullDescription || '',
      category: project.category?._id || project.category || '',
      technologies: (project.technologies || []).map((t) => t._id || t),
      thumbnail: project.thumbnail || { url: '', mediaId: null, alt: '' },
      coverImage: project.coverImage || { url: '', mediaId: null, alt: '' },
      gallery: project.gallery || [],
      featuresText: (project.features || []).join('\n'),
      problemStatement: project.problemStatement || '',
      solution: project.solution || '',
      role: project.role || '',
      challenges: project.challenges || '',
      implementation: project.implementation || '',
      lessonsLearned: project.lessonsLearned || '',
      githubUrl: project.githubUrl || '',
      frontendGithubUrl: project.frontendGithubUrl || '',
      backendGithubUrl: project.backendGithubUrl || '',
      liveDemoUrl: project.liveDemoUrl || '',
      documentationUrl: project.documentationUrl || '',
      videoUrl: project.videoUrl || '',
      startDate: project.startDate ? project.startDate.slice(0, 10) : '',
      completionDate: project.completionDate ? project.completionDate.slice(0, 10) : '',
      projectStatus: project.projectStatus || 'completed',
      publicationStatus: project.publicationStatus || 'draft',
      isFeatured: Boolean(project.isFeatured),
      displayOrder: project.displayOrder ?? 0,
    });
  }, [project]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditing ? adminService.projects.update(id, payload) : adminService.projects.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'featured-projects'] });
      toast.success(isEditing ? 'Project updated' : 'Project created');
      navigate('/admin/projects');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const toggleTech = (techId) => {
    setForm((f) => ({
      ...f,
      technologies: f.technologies.includes(techId)
        ? f.technologies.filter((t) => t !== techId)
        : [...f.technologies, techId],
    }));
  };

  const moveGalleryItem = (idx, dir) => {
    setForm((f) => {
      const next = [...f.gallery];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return f;
      [next[idx], next[target]] = [next[target], next[idx]];
      return {
        ...f,
        gallery: next.map((item, i) => ({ ...item, displayOrder: i })),
      };
    });
  };

  const handleSubmit = (e, overrideStatus) => {
    if (e) e.preventDefault();
    mutation.mutate({
      title: form.title,
      slug: form.slug || undefined,
      shortDescription: form.shortDescription,
      fullDescription: form.fullDescription,
      category: form.category || null,
      technologies: form.technologies,
      thumbnail: form.thumbnail,
      coverImage: form.coverImage,
      gallery: form.gallery.map((g, idx) => ({ ...g, displayOrder: idx })),
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      problemStatement: form.problemStatement,
      solution: form.solution,
      role: form.role,
      challenges: form.challenges,
      implementation: form.implementation,
      lessonsLearned: form.lessonsLearned,
      githubUrl: form.githubUrl,
      frontendGithubUrl: form.frontendGithubUrl,
      backendGithubUrl: form.backendGithubUrl,
      liveDemoUrl: form.liveDemoUrl,
      documentationUrl: form.documentationUrl,
      videoUrl: form.videoUrl,
      startDate: form.startDate || null,
      completionDate: form.completionDate || null,
      projectStatus: form.projectStatus,
      publicationStatus: overrideStatus || form.publicationStatus,
      isFeatured: form.isFeatured,
      displayOrder: Number(form.displayOrder) || 0,
    });
  };

  if (isEditing && loadingProject) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SeoHead title={isEditing ? 'Edit Project — CMS Studio' : 'Create Project — CMS Studio'} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigate('/admin/projects')}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="font-display text-2xl font-extrabold text-text-primary">
            {isEditing ? 'Edit Project' : 'Create New Project'}
          </h1>
        </div>
      </div>

      <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
        {/* Basic Information */}
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-text-primary">Basic Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Project Title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <Input
              label="URL Slug (auto-generated if blank)"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            />
          </div>

          <Textarea
            label="Short Description"
            required
            rows={2}
            value={form.shortDescription}
            onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
          />

          <Textarea
            label="Full Overview / Description"
            rows={5}
            value={form.fullDescription}
            onChange={(e) => setForm((f) => ({ ...f, fullDescription: e.target.value }))}
          />

          <div className="grid gap-4 sm:grid-cols-4">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Select
              label="Project Status"
              value={form.projectStatus}
              onChange={(e) => setForm((f) => ({ ...f, projectStatus: e.target.value }))}
            >
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="maintained">Maintained</option>
              <option value="planned">Planned</option>
            </Select>

            <Select
              label="Publication Status"
              value={form.publicationStatus}
              onChange={(e) => setForm((f) => ({ ...f, publicationStatus: e.target.value }))}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </Select>

            <Input
              label="Display Order"
              type="number"
              min="0"
              value={form.displayOrder}
              onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
              className="h-4 w-4 rounded border-border-subtle bg-bg-primary text-accent-primary"
            />
            Feature this project on the Homepage
          </label>
        </Card>

        {/* Technologies */}
        <Card className="space-y-3">
          <h2 className="font-display text-lg font-bold text-text-primary">Technologies Used</h2>
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech) => {
              const selected = form.technologies.includes(tech._id);
              return (
                <button
                  key={tech._id}
                  type="button"
                  onClick={() => toggleTech(tech._id)}
                  className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                    selected
                      ? 'border-accent-primary bg-accent-primary/20 text-white'
                      : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tech.name}
                </button>
              );
            })}
            {technologies.length === 0 && (
              <p className="text-xs text-text-muted">Add technologies in the Technologies section first.</p>
            )}
          </div>
        </Card>

        {/* Media & Screenshot Gallery */}
        <Card className="space-y-6">
          <h2 className="font-display text-lg font-bold text-text-primary">Project Media</h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">
                Main Thumbnail
              </p>
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-bg-primary">
                  {form.thumbnail?.url ? (
                    <img
                      src={resolveMediaUrl(form.thumbnail.url)}
                      alt="Thumbnail"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-text-muted" />
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setPickerMode('thumbnail')}>
                    Select / Upload
                  </Button>
                  {form.thumbnail?.url && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setForm((f) => ({ ...f, thumbnail: { url: '', mediaId: null, alt: '' } }))}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">
                Cover Image (Detail Hero)
              </p>
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-bg-primary">
                  {form.coverImage?.url ? (
                    <img
                      src={resolveMediaUrl(form.coverImage.url)}
                      alt="Cover"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-text-muted" />
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setPickerMode('coverImage')}>
                    Select / Upload
                  </Button>
                  {form.coverImage?.url && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setForm((f) => ({ ...f, coverImage: { url: '', mediaId: null, alt: '' } }))}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
                Screenshots Gallery ({form.gallery.length})
              </p>
              <Button variant="secondary" size="sm" onClick={() => setPickerMode('gallery')}>
                <Plus className="h-3.5 w-3.5" />
                Add Screenshot
              </Button>
            </div>

            {form.gallery.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {form.gallery.map((item, idx) => (
                  <div
                    key={`${item.url}-${idx}`}
                    className="flex gap-3 rounded-xl border border-border-subtle bg-bg-primary p-3"
                  >
                    <img
                      src={resolveMediaUrl(item.url)}
                      alt={item.alt || 'Screenshot'}
                      className="h-20 w-28 shrink-0 rounded-lg object-cover"
                    />
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        placeholder="Image caption..."
                        value={item.caption || ''}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            gallery: f.gallery.map((g, i) =>
                              i === idx ? { ...g, caption: e.target.value } : g
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-primary"
                      />
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={idx === 0}
                          onClick={() => moveGalleryItem(idx, -1)}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={idx === form.gallery.length - 1}
                          onClick={() => moveGalleryItem(idx, 1)}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              gallery: f.gallery.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Technical Details & Case Study */}
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-text-primary">
            Technical Case Study &amp; Dates
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="My Role"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            />
            <Input
              label="Start Date"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
            />
            <Input
              label="Completion Date"
              type="date"
              value={form.completionDate}
              onChange={(e) => setForm((f) => ({ ...f, completionDate: e.target.value }))}
            />
          </div>

          <Textarea
            label="Main Features (one per line)"
            rows={3}
            value={form.featuresText}
            onChange={(e) => setForm((f) => ({ ...f, featuresText: e.target.value }))}
          />
          <Textarea
            label="Problem Statement"
            rows={3}
            value={form.problemStatement}
            onChange={(e) => setForm((f) => ({ ...f, problemStatement: e.target.value }))}
          />
          <Textarea
            label="Proposed Solution"
            rows={3}
            value={form.solution}
            onChange={(e) => setForm((f) => ({ ...f, solution: e.target.value }))}
          />
          <Textarea
            label="Technical Implementation"
            rows={3}
            value={form.implementation}
            onChange={(e) => setForm((f) => ({ ...f, implementation: e.target.value }))}
          />
          <Textarea
            label="Development Challenges"
            rows={2}
            value={form.challenges}
            onChange={(e) => setForm((f) => ({ ...f, challenges: e.target.value }))}
          />
          <Textarea
            label="Lessons Learned"
            rows={2}
            value={form.lessonsLearned}
            onChange={(e) => setForm((f) => ({ ...f, lessonsLearned: e.target.value }))}
          />
        </Card>

        {/* Project Links */}
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-text-primary">External Links</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Live Demo URL"
              value={form.liveDemoUrl}
              onChange={(e) => setForm((f) => ({ ...f, liveDemoUrl: e.target.value }))}
            />
            <Input
              label="GitHub Repository URL"
              value={form.githubUrl}
              onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
            />
            <Input
              label="Frontend GitHub URL"
              value={form.frontendGithubUrl}
              onChange={(e) => setForm((f) => ({ ...f, frontendGithubUrl: e.target.value }))}
            />
            <Input
              label="Backend GitHub URL"
              value={form.backendGithubUrl}
              onChange={(e) => setForm((f) => ({ ...f, backendGithubUrl: e.target.value }))}
            />
            <Input
              label="Documentation URL"
              value={form.documentationUrl}
              onChange={(e) => setForm((f) => ({ ...f, documentationUrl: e.target.value }))}
            />
            <Input
              label="Video Demo URL"
              value={form.videoUrl}
              onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
            />
          </div>
        </Card>

        <div className="flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            isLoading={mutation.isPending}
            onClick={() => handleSubmit(null, 'draft')}
          >
            Save as Draft
          </Button>
          <Button type="submit" size="lg" isLoading={mutation.isPending}>
            <Save className="h-4 w-4" />
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
          {form.publicationStatus !== 'published' && (
            <Button
              type="button"
              variant="cyan"
              size="lg"
              isLoading={mutation.isPending}
              onClick={() => handleSubmit(null, 'published')}
            >
              Save &amp; Publish
            </Button>
          )}
        </div>
      </form>

      <MediaPickerModal
        open={Boolean(pickerMode)}
        onClose={() => setPickerMode(null)}
        onSelect={(media) => {
          if (pickerMode === 'gallery') {
            setForm((f) => ({
              ...f,
              gallery: [
                ...f.gallery,
                {
                  url: media.url,
                  mediaId: media._id,
                  caption: '',
                  alt: media.alt || media.originalName,
                  displayOrder: f.gallery.length,
                },
              ],
            }));
          } else if (pickerMode) {
            setForm((f) => ({
              ...f,
              [pickerMode]: {
                url: media.url,
                mediaId: media._id,
                alt: media.alt || media.originalName,
              },
            }));
          }
        }}
      />
    </div>
  );
}
