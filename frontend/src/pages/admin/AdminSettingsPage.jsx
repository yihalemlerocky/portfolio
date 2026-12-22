import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/FormFields';
import { Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';

const SECTION_LABELS = [
  ['hero', 'Hero Section'],
  ['about', 'About Preview'],
  ['featuredProjects', 'Featured Projects'],
  ['skills', 'Skills Overview'],
  ['education', 'Education Section'],
  ['certifications', 'Certifications Section'],
  ['achievements', 'Achievements Section'],
  ['contact', 'Contact Call-to-Action'],
];

const DEFAULT_NAV_LINKS = [
  { label: 'Home', path: '/', isVisible: true, displayOrder: 0 },
  { label: 'About', path: '/about', isVisible: true, displayOrder: 1 },
  { label: 'Skills', path: '/skills', isVisible: true, displayOrder: 2 },
  { label: 'Projects', path: '/projects', isVisible: true, displayOrder: 3 },
  { label: 'Education', path: '/education', isVisible: false, displayOrder: 5 },
  { label: 'Contact', path: '/contact', isVisible: true, displayOrder: 6 },
];

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: adminService.getSettings,
  });

  const [form, setForm] = useState({
    websiteName: 'DEV.FOLIO',
    websiteDescription: '',
    seoTitle: '',
    seoDescription: '',
    contactEmail: '',
    footerText: '',
    copyrightText: '',
    socialLinks: { github: '', linkedin: '', twitter: '', website: '' },
    sectionVisibility: {
      hero: true,
      about: true,
      featuredProjects: true,
      skills: true,
      education: false,
      certifications: true,
      achievements: true,
      contact: true,
    },
    navigationLinks: DEFAULT_NAV_LINKS,
  });

  useEffect(() => {
    if (!settings) return;
    setForm({
      websiteName: settings.websiteName || 'DEV.FOLIO',
      websiteDescription: settings.websiteDescription || '',
      seoTitle: settings.seoTitle || '',
      seoDescription: settings.seoDescription || '',
      contactEmail: settings.contactEmail || '',
      footerText: settings.footerText || '',
      copyrightText: settings.copyrightText || '',
      socialLinks: {
        github: settings.socialLinks?.github || '',
        linkedin: settings.socialLinks?.linkedin || '',
        twitter: settings.socialLinks?.twitter || '',
        website: settings.socialLinks?.website || '',
      },
      sectionVisibility: {
        hero: settings.sectionVisibility?.hero ?? true,
        about: settings.sectionVisibility?.about ?? true,
        featuredProjects: settings.sectionVisibility?.featuredProjects ?? true,
        skills: settings.sectionVisibility?.skills ?? true,
        education: settings.sectionVisibility?.education ?? false,
        certifications: settings.sectionVisibility?.certifications ?? true,
        achievements: settings.sectionVisibility?.achievements ?? true,
        contact: settings.sectionVisibility?.contact ?? true,
      },
      navigationLinks: settings.navigationLinks?.length
        ? settings.navigationLinks
        : DEFAULT_NAV_LINKS,
    });
  }, [settings]);

  const mutation = useMutation({
    mutationFn: adminService.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'settings'] });
      toast.success('Website settings saved');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SeoHead title="Website Settings — CMS Studio" />
      <h1 className="font-display text-2xl font-extrabold text-text-primary">Website Settings</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="space-y-6"
      >
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-text-primary">General &amp; SEO</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Website Name / Brand"
              value={form.websiteName}
              onChange={(e) => setForm((f) => ({ ...f, websiteName: e.target.value }))}
            />
            <Input
              label="Public Contact Email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
            />
          </div>
          <Input
            label="SEO Page Title"
            value={form.seoTitle}
            onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
          />
          <Textarea
            label="SEO Meta Description"
            rows={2}
            value={form.seoDescription}
            onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
          />
          <Input
            label="Footer Tagline"
            value={form.footerText}
            onChange={(e) => setForm((f) => ({ ...f, footerText: e.target.value }))}
          />
          <Input
            label="Copyright Text"
            value={form.copyrightText}
            onChange={(e) => setForm((f) => ({ ...f, copyrightText: e.target.value }))}
          />
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-text-primary">Social Links</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="GitHub"
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, github: e.target.value } }))
              }
            />
            <Input
              label="LinkedIn"
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, linkedin: e.target.value } }))
              }
            />
            <Input
              label="Twitter / X"
              value={form.socialLinks.twitter}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, twitter: e.target.value } }))
              }
            />
            <Input
              label="Website"
              value={form.socialLinks.website}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, website: e.target.value } }))
              }
            />
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-display text-lg font-bold text-text-primary">
            Public Section Visibility
          </h2>
          <p className="text-xs text-text-muted">
            Show or hide optional sections on the public portfolio, such as Education, Certifications, or Achievements.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {SECTION_LABELS.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 text-sm text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.sectionVisibility[key])}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      sectionVisibility: { ...f.sectionVisibility, [key]: e.target.checked },
                    }))
                  }
                />
                {label}
              </label>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-display text-lg font-bold text-text-primary">
            Navigation Bar Buttons
          </h2>
          <p className="text-xs text-text-muted">
            Control which navigation buttons appear in the public top menu.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {form.navigationLinks.filter((nav) => nav.path !== '/experience' && nav.path !== '/education').map((nav) => (
              <label
                key={nav.path}
                className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-primary px-4 py-2.5 text-sm text-text-primary cursor-pointer"
              >
                <span>
                  {nav.label}{' '}
                  <span className="font-mono text-xs text-text-muted">({nav.path})</span>
                </span>
                <input
                  type="checkbox"
                  checked={nav.isVisible !== false}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      navigationLinks: f.navigationLinks.map((item) =>
                        item.path === nav.path ? { ...item, isVisible: e.target.checked } : item
                      ),
                    }))
                  }
                />
              </label>
            ))}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={mutation.isPending}>
            <Save className="h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
