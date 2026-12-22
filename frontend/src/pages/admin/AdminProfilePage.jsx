import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image as ImageIcon, Save, Trash2 } from 'lucide-react';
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

export default function AdminProfilePage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [pickerTarget, setPickerTarget] = useState(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin', 'profile'],
    queryFn: adminService.getProfile,
  });

  const [form, setForm] = useState({
    fullName: '',
    professionalTitle: '',
    shortIntroduction: '',
    fullBiography: '',
    tagline: '',
    availabilityStatus: 'available',
    availabilityLabel: '',
    location: '',
    email: '',
    yearsOfExperience: '',
    careerObjectives: '',
    technicalInterestsText: '',
    personalHighlightsText: '',
    profileImage: { url: '', mediaId: null, alt: '' },
    heroImage: { url: '', mediaId: null, alt: '' },
    socialLinks: { github: '', linkedin: '', twitter: '', website: '' },
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      fullName: profile.fullName || '',
      professionalTitle: profile.professionalTitle || '',
      shortIntroduction: profile.shortIntroduction || '',
      fullBiography: profile.fullBiography || '',
      tagline: profile.tagline || '',
      availabilityStatus: profile.availabilityStatus || 'available',
      availabilityLabel: profile.availabilityLabel || '',
      location: profile.location || '',
      email: profile.email || '',
      yearsOfExperience: profile.yearsOfExperience ?? '',
      careerObjectives: profile.careerObjectives || '',
      technicalInterestsText: (profile.technicalInterests || []).join(', '),
      personalHighlightsText: (profile.personalHighlights || []).join('\n'),
      profileImage: profile.profileImage || { url: '', mediaId: null, alt: '' },
      heroImage: profile.heroImage || { url: '', mediaId: null, alt: '' },
      socialLinks: {
        github: profile.socialLinks?.github || '',
        linkedin: profile.socialLinks?.linkedin || '',
        twitter: profile.socialLinks?.twitter || '',
        website: profile.socialLinks?.website || '',
      },
    });
  }, [profile]);

  const mutation = useMutation({
    mutationFn: adminService.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'profile'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'profile'] });
      toast.success('Profile updated and live on public portfolio');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      fullName: form.fullName,
      professionalTitle: form.professionalTitle,
      shortIntroduction: form.shortIntroduction,
      fullBiography: form.fullBiography,
      tagline: form.tagline,
      availabilityStatus: form.availabilityStatus,
      availabilityLabel: form.availabilityLabel,
      location: form.location,
      email: form.email,
      yearsOfExperience: form.yearsOfExperience === '' ? null : Number(form.yearsOfExperience),
      careerObjectives: form.careerObjectives,
      technicalInterests: form.technicalInterestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      personalHighlights: form.personalHighlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      profileImage: form.profileImage,
      heroImage: form.heroImage,
      socialLinks: form.socialLinks,
    });
  };

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SeoHead title="Profile Management — CMS Studio" />

      <div>
        <h1 className="font-display text-2xl font-extrabold text-text-primary">
          Profile &amp; Biography
        </h1>
        <p className="text-sm text-text-secondary">
          Manage your public identity, profile photo, hero image, biography, and social links.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">
              Profile Photo
            </p>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-bg-primary">
                {form.profileImage?.url ? (
                  <img
                    src={resolveMediaUrl(form.profileImage.url)}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-6 w-6 text-text-muted" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPickerTarget('profileImage')}>
                  Choose / Upload
                </Button>
                {form.profileImage?.url && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, profileImage: { url: '', mediaId: null, alt: '' } }))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-secondary">
              Cover / Hero Image
            </p>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-bg-primary">
                {form.heroImage?.url ? (
                  <img
                    src={resolveMediaUrl(form.heroImage.url)}
                    alt="Hero"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-6 w-6 text-text-muted" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPickerTarget('heroImage')}>
                  Choose / Upload
                </Button>
                {form.heroImage?.url && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, heroImage: { url: '', mediaId: null, alt: '' } }))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            />
            <Input
              label="Professional Title"
              required
              value={form.professionalTitle}
              onChange={(e) => setForm((f) => ({ ...f, professionalTitle: e.target.value }))}
            />
          </div>

          <Input
            label="Tagline"
            value={form.tagline}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
          />

          <Textarea
            label="Short Introduction (Hero)"
            rows={2}
            value={form.shortIntroduction}
            onChange={(e) => setForm((f) => ({ ...f, shortIntroduction: e.target.value }))}
          />

          <Textarea
            label="Full Biography"
            rows={6}
            value={form.fullBiography}
            onChange={(e) => setForm((f) => ({ ...f, fullBiography: e.target.value }))}
          />

          <Textarea
            label="Career Objectives"
            rows={3}
            value={form.careerObjectives}
            onChange={(e) => setForm((f) => ({ ...f, careerObjectives: e.target.value }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Technical Interests (comma-separated)"
              value={form.technicalInterestsText}
              onChange={(e) => setForm((f) => ({ ...f, technicalInterestsText: e.target.value }))}
            />
            <Input
              label="Years of Experience"
              type="number"
              min="0"
              value={form.yearsOfExperience}
              onChange={(e) => setForm((f) => ({ ...f, yearsOfExperience: e.target.value }))}
            />
          </div>

          <Textarea
            label="Personal Highlights (one per line)"
            rows={3}
            value={form.personalHighlightsText}
            onChange={(e) => setForm((f) => ({ ...f, personalHighlightsText: e.target.value }))}
          />
        </Card>

        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Availability Status"
              value={form.availabilityStatus}
              onChange={(e) => setForm((f) => ({ ...f, availabilityStatus: e.target.value }))}
            >
              <option value="available">Available</option>
              <option value="open_to_offers">Open to Offers</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </Select>
            <Input
              label="Availability Badge Text"
              value={form.availabilityLabel}
              onChange={(e) => setForm((f) => ({ ...f, availabilityLabel: e.target.value }))}
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
            <Input
              label="Public Contact Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="GitHub URL"
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, github: e.target.value } }))
              }
            />
            <Input
              label="LinkedIn URL"
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, linkedin: e.target.value } }))
              }
            />
            <Input
              label="Twitter / X URL"
              value={form.socialLinks.twitter}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, twitter: e.target.value } }))
              }
            />
            <Input
              label="Personal Website URL"
              value={form.socialLinks.website}
              onChange={(e) =>
                setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, website: e.target.value } }))
              }
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={mutation.isPending}>
            <Save className="h-4 w-4" />
            Save Profile Changes
          </Button>
        </div>
      </form>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(media) => {
          if (!pickerTarget) return;
          setForm((f) => ({
            ...f,
            [pickerTarget]: { url: media.url, mediaId: media._id, alt: media.alt || media.originalName },
          }));
        }}
      />
    </div>
  );
}
