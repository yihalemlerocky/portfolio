import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Code2,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { publicService } from '../../services/public.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import ProjectCard from '../../components/portfolio/ProjectCard';
import { formatDate, resolveMediaUrl } from '../../utils/format';

export default function HomePage() {
  const { data: profile, isLoading: loadingProfile, isError: errorProfile, refetch: refetchProfile } = useQuery({
    queryKey: ['public', 'profile'],
    queryFn: publicService.getProfile,
  });

  const { data: settings } = useQuery({
    queryKey: ['public', 'settings'],
    queryFn: publicService.getSettings,
  });

  const { data: featuredProjects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['public', 'featured-projects'],
    queryFn: publicService.getFeaturedProjects,
  });

  const { data: skillsData } = useQuery({
    queryKey: ['public', 'skills'],
    queryFn: publicService.getSkills,
  });

  const { data: education = [] } = useQuery({
    queryKey: ['public', 'education'],
    queryFn: publicService.getEducation,
  });

  const { data: certificates = [] } = useQuery({
    queryKey: ['public', 'certificates'],
    queryFn: publicService.getCertificates,
  });

  const { data: resume } = useQuery({
    queryKey: ['public', 'resume'],
    queryFn: publicService.getResume,
  });

  const vis = settings?.sectionVisibility || {};
  const profileImg = resolveMediaUrl(profile?.profileImage?.url);
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  const resumeHref = `${apiBase.replace(/\/$/, '')}/resume/download`;

  if (errorProfile) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState title="Could not load portfolio" onRetry={refetchProfile} />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <SeoHead
        title={settings?.seoTitle || `${profile?.fullName || 'Developer'} — ${profile?.professionalTitle || 'Portfolio'}`}
        description={settings?.seoDescription || profile?.shortIntroduction}
      />

      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-accent-primary/15 blur-[130px]" />

      {/* 1. HERO SECTION */}
      {vis.hero !== false && (
        <section className="relative border-b border-border-subtle/60 bg-grid-subtle bg-grid-36">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                {profile?.availabilityLabel && (
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-card/90 px-3.5 py-1.5 font-mono text-xs text-text-secondary">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        profile.availabilityStatus === 'available'
                          ? 'bg-emerald-400 animate-pulse'
                          : profile.availabilityStatus === 'open_to_offers'
                            ? 'bg-accent-secondary'
                            : 'bg-amber-400'
                      }`}
                    />
                    {profile.availabilityLabel}
                  </div>
                )}

                {loadingProfile ? (
                  <div className="space-y-4">
                    <div className="h-12 w-3/4 animate-pulse rounded-xl bg-bg-card" />
                    <div className="h-6 w-1/2 animate-pulse rounded-xl bg-bg-card" />
                  </div>
                ) : (
                  <>
                    <p className="font-mono text-sm text-accent-secondary">
                      &gt;_ {profile?.professionalTitle || 'Full-Stack Software Engineer'}
                    </p>
                    <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
                      Hi, I&apos;m{' '}
                      <span className="bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
                        {profile?.fullName || 'Developer'}
                      </span>
                    </h1>
                    {profile?.tagline && (
                      <p className="mt-3 font-display text-lg font-medium text-text-primary/90 sm:text-xl">
                        {profile.tagline}
                      </p>
                    )}
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                      {profile?.shortIntroduction ||
                        'Building modern, scalable, and user-friendly web applications.'}
                    </p>
                  </>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-accent-primary-hover"
                  >
                    View My Projects
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {resume && (
                    <a
                      href={resumeHref}
                      className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-6 py-3 text-sm font-semibold text-text-primary transition hover:border-accent-secondary/60 hover:text-accent-secondary"
                    >
                      <Download className="h-4 w-4" />
                      Download My CV
                    </a>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {profile?.socialLinks?.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3.5 py-2 text-xs font-medium text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                    >
                      <Github className="h-4 w-4" />
                      GitHub
                    </a>
                  )}
                  {profile?.socialLinks?.linkedin && (
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3.5 py-2 text-xs font-medium text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                    >
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </a>
                  )}
                  {profile?.location && (
                    <span className="inline-flex items-center gap-1.5 px-2 text-xs text-text-muted">
                      <MapPin className="h-3.5 w-3.5 text-accent-secondary" />
                      {profile.location}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Hero Showcase Card (Profile Portrait + Terminal Inspector) */}
              <div className="lg:col-span-5">
                <Card className="relative overflow-hidden border-border-subtle/90 bg-bg-secondary/95 p-0">
                  <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">developer@portfolio:~</span>
                    <Terminal className="h-3.5 w-3.5 text-accent-primary" />
                  </div>

                  <div className="p-6">
                    {profileImg ? (
                      <div className="mb-5 flex items-center gap-4">
                        <img
                          src={profileImg}
                          alt={profile?.fullName || 'Profile portrait'}
                          className="h-20 w-20 rounded-2xl border border-accent-primary/40 object-cover shadow-glow"
                        />
                        <div>
                          <p className="font-display text-lg font-bold text-text-primary">
                            {profile?.fullName}
                          </p>
                          <p className="text-xs text-accent-secondary">{profile?.professionalTitle}</p>
                        </div>
                      </div>
                    ) : null}

                    <div className="space-y-2 rounded-xl border border-border-subtle bg-bg-primary p-4 font-mono text-xs leading-relaxed">
                      <p className="text-text-muted">
                        <span className="text-accent-secondary">$</span> whoami
                      </p>
                      <p className="text-text-primary">
                        {profile?.fullName || 'Full-Stack Developer'} — {profile?.professionalTitle || 'Software Engineer'}
                      </p>
                      <p className="pt-1 text-text-muted">
                        <span className="text-accent-secondary">$</span> stats --overview
                      </p>
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div className="rounded-lg border border-border-subtle bg-bg-card p-2.5">
                          <p className="text-[10px] uppercase text-text-muted">Featured Work</p>
                          <p className="font-display text-lg font-bold text-accent-primary">
                            {featuredProjects.length}
                          </p>
                        </div>
                        <div className="rounded-lg border border-border-subtle bg-bg-card p-2.5">
                          <p className="text-[10px] uppercase text-text-muted">Core Skills</p>
                          <p className="font-display text-lg font-bold text-accent-secondary">
                            {skillsData?.skills?.length || 0}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. ABOUT PREVIEW */}
      {vis.about !== false && profile?.fullBiography && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge variant="violet">About Me</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold text-text-primary">
                Engineering with precision and purpose
              </h2>
              <Link
                to="/about"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent-secondary hover:underline"
              >
                Read full biography
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <Card className="lg:col-span-7">
              <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary sm:text-base">
                {profile.fullBiography.slice(0, 420)}
                {profile.fullBiography.length > 420 ? '...' : ''}
              </p>
            </Card>
          </div>
        </section>
      )}

      {/* 3. FEATURED PROJECTS */}
      {vis.featuredProjects !== false && (
        <section className="border-y border-border-subtle/60 bg-bg-secondary/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="cyan">// Selected Projects</Badge>
                <h2 className="mt-3 font-display text-3xl font-bold text-text-primary">
                  Featured Software Projects
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 text-sm font-semibold text-accent-primary hover:underline"
              >
                Explore all projects
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loadingProjects ? (
              <CardGridSkeleton count={3} />
            ) : featuredProjects.length === 0 ? (
              <EmptyState
                icon={Code2}
                title="No featured projects yet"
                description="Featured projects selected in the admin dashboard will appear here automatically."
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredProjects.map((project, idx) => (
                  <ProjectCard key={project._id} project={project} index={idx} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. SKILLS OVERVIEW */}
      {vis.skills !== false && skillsData?.skills?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="violet">Technical Arsenal</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold text-text-primary">
                Core Technologies &amp; Skills
              </h2>
            </div>
            <Link
              to="/skills"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-secondary hover:underline"
            >
              View all skills
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {skillsData.skills.slice(0, 12).map((skill) => (
              <Card key={skill._id} hover className="flex flex-col items-center p-4 text-center">
                <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-bg-primary font-mono text-sm font-bold text-accent-secondary">
                  {skill.iconUrl ? (
                    <img src={resolveMediaUrl(skill.iconUrl)} alt={skill.name} className="h-6 w-6 object-contain" />
                  ) : (
                    skill.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <p className="text-sm font-medium text-text-primary">{skill.name}</p>
                {skill.yearsLabel && <p className="mt-0.5 text-[11px] text-text-muted">{skill.yearsLabel}</p>}
              </Card>
            ))}
          </div>
        </section>
      )}

      {vis.education === true && (
        <section className="border-t border-border-subtle/60 bg-bg-secondary/30">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 lg:px-8 md:grid-cols-2">
            <Card>
              <h2 className="font-display text-xl font-bold text-text-primary">Education</h2>
              <div className="mt-4 space-y-3">{education.slice(0, 3).map((item) => <div key={item._id} className="border-l-2 border-accent-secondary/40 pl-3"><p className="text-sm font-semibold text-text-primary">{item.degree}</p><p className="text-sm text-text-secondary">{item.institutionName}</p><p className="text-xs text-text-muted">{formatDate(item.startDate)} – {item.isCurrent ? 'Present' : formatDate(item.endDate)}</p></div>)}</div>
              <Link to="/education" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-secondary">View education <ArrowRight className="h-4 w-4" /></Link>
            </Card>
          </div>
        </section>
      )}

      {/* Certifications remain independently controlled in website settings. */}
      {vis.certifications !== false && (
        <section className="border-t border-border-subtle/60 bg-bg-secondary/30">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:px-8">
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-accent-primary" />
                  <h3 className="font-display text-lg font-bold">Certifications</h3>
                </div>
              </div>
              <div className="space-y-4">
                {certificates.slice(0, 3).map((cert) => (
                  <div key={cert._id} className="border-l-2 border-border-subtle pl-3.5">
                    <p className="text-sm font-semibold text-text-primary">{cert.title}</p>
                    <p className="text-xs text-text-secondary">{cert.issuingOrganization}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-text-muted">
                      {formatDate(cert.issueDate)}
                    </p>
                  </div>
                ))}
                {certificates.length === 0 && (
                  <p className="text-sm text-text-muted">No certifications published yet.</p>
                )}
              </div>
            </Card>
        </div>
      </section>
      )}

      {/* 8. CONTACT CTA */}
      {vis.contact !== false && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-accent-primary/30 bg-gradient-to-br from-bg-card via-bg-secondary to-accent-primary/10 p-8 sm:p-12">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent-secondary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Let&apos;s Build Something Great
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-text-primary sm:text-3xl">
                  Have a project or engineering role in mind?
                </h2>
                <p className="mt-2 max-w-xl text-sm text-text-secondary">
                  Reach out directly through the contact form and I&apos;ll respond promptly.
                </p>
              </div>
              <Link
                to="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent-secondary px-6 py-3.5 text-sm font-semibold text-bg-primary shadow-glow-cyan transition hover:bg-accent-secondary-hover"
              >
                <Mail className="h-4 w-4" />
                Start a Conversation
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
