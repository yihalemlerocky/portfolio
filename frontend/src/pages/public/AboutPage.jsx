import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Compass, Download, Linkedin, Sparkles } from 'lucide-react';
import { publicService } from '../../services/public.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { ErrorState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { resolveMediaUrl } from '../../utils/format';

export default function AboutPage() {
  const { data: profile, isLoading, isError, refetch } = useQuery({
    queryKey: ['public', 'profile'],
    queryFn: publicService.getProfile,
  });

  const { data: resume } = useQuery({
    queryKey: ['public', 'resume'],
    queryFn: publicService.getResume,
  });

  const profileImg = resolveMediaUrl(profile?.profileImage?.url);
  const apiBase = import.meta.env.VITE_API_URL || '/api';

  if (isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SeoHead
        title={`About — ${profile?.fullName || 'Developer Portfolio'}`}
        description={profile?.shortIntroduction}
      />

      <div className="mb-10">
        <Badge variant="cyan">About Me</Badge>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-text-primary sm:text-4xl">
          {profile?.fullName || 'Software Engineer'}
        </h1>
        {profile?.professionalTitle && (
          <p className="mt-1 text-lg text-accent-primary">{profile.professionalTitle}</p>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-80 lg:col-span-7" />
          <Skeleton className="h-80 lg:col-span-5" />
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {profile?.shortIntroduction && (
              <Card>
                <p className="text-base font-medium leading-relaxed text-text-primary">
                  {profile.shortIntroduction}
                </p>
              </Card>
            )}

            {profile?.fullBiography && (
              <Card>
                <h2 className="mb-3 font-display text-xl font-bold text-text-primary">Biography</h2>
                <div className="whitespace-pre-line text-sm leading-relaxed text-text-secondary sm:text-base">
                  {profile.fullBiography}
                </div>
              </Card>
            )}

            {profile?.careerObjectives && (
              <Card>
                <div className="mb-2 flex items-center gap-2 text-accent-secondary">
                  <Compass className="h-5 w-5" />
                  <h2 className="font-display text-lg font-bold text-text-primary">Career Objectives</h2>
                </div>
                <p className="text-sm leading-relaxed text-text-secondary">{profile.careerObjectives}</p>
              </Card>
            )}

            {profile?.personalHighlights?.length > 0 && (
              <Card>
                <div className="mb-3 flex items-center gap-2 text-accent-primary">
                  <Sparkles className="h-5 w-5" />
                  <h2 className="font-display text-lg font-bold text-text-primary">Key Highlights</h2>
                </div>
                <ul className="space-y-2.5">
                  {profile.personalHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-text-secondary">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            {profileImg && (
              <Card className="overflow-hidden p-2">
                <img
                  src={profileImg}
                  alt={profile?.fullName || 'Profile'}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              </Card>
            )}

            <Card className="space-y-4">
              <div className="flex flex-wrap gap-3">
                {profile?.socialLinks?.linkedin && (
                  <a
                    href={profile.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-accent-primary/50 bg-accent-primary/15 px-4 py-2.5 text-sm font-medium text-text-primary transition hover:bg-accent-primary/25"
                  >
                    <Linkedin className="h-4 w-4" />
                    Open LinkedIn
                  </a>
                )}
                {resume && (
                  <a
                    href={`${apiBase.replace(/\/$/, '')}/resume/download`}
                    className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2.5 text-sm font-medium text-text-primary transition hover:border-accent-secondary/60"
                  >
                    <Download className="h-4 w-4" />
                    Download CV
                  </a>
                )}
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-primary px-4 py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary"
                >
                  Get in Touch
                </Link>
              </div>
            </Card>

            {profile?.technicalInterests?.length > 0 && (
              <Card>
                <h2 className="mb-3 font-display text-lg font-bold text-text-primary">
                  Technical Interests
                </h2>
                <div className="flex flex-wrap gap-2">
                  {profile.technicalInterests.map((interest) => (
                    <Badge key={interest} variant="violet">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
