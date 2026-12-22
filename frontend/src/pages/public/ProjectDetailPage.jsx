import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Github,
  PlayCircle,
} from 'lucide-react';
import { publicService } from '../../services/public.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LightboxModal } from '../../components/common/Modals';
import { ErrorState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import ProjectCard from '../../components/portfolio/ProjectCard';
import { formatDateRange, resolveMediaUrl } from '../../utils/format';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public', 'project', slug],
    queryFn: () => publicService.getProjectBySlug(slug),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-14 sm:px-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError || !data?.project) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <ErrorState
          title="Project not found"
          message="This project may have been moved, unpublished, or does not exist."
          onRetry={refetch}
        />
      </div>
    );
  }

  const { project, related = [] } = data;
  const heroImg = resolveMediaUrl(project.coverImage?.url || project.thumbnail?.url);
  const galleryImages = (project.gallery || [])
    .slice()
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((img) => ({
      ...img,
      url: resolveMediaUrl(img.url),
    }));

  const links = [
    { label: 'Live Demo', url: project.liveDemoUrl, icon: ExternalLink, primary: true },
    { label: 'GitHub Repository', url: project.githubUrl, icon: Github },
    { label: 'Frontend Repo', url: project.frontendGithubUrl, icon: Github },
    { label: 'Backend Repo', url: project.backendGithubUrl, icon: Github },
    { label: 'Documentation', url: project.documentationUrl, icon: BookOpen },
    { label: 'Video Demo', url: project.videoUrl, icon: PlayCircle },
  ].filter((item) => Boolean(item.url));

  const sections = [
    { title: 'Overview', content: project.fullDescription },
    { title: 'Problem Statement', content: project.problemStatement },
    { title: 'Proposed Solution', content: project.solution },
    { title: 'Technical Implementation', content: project.implementation },
    { title: 'Development Challenges', content: project.challenges },
    { title: 'Lessons Learned', content: project.lessonsLearned },
  ].filter((sec) => Boolean(sec.content?.trim()));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead
        title={`${project.title} — Project Case Study`}
        description={project.shortDescription}
      />

      <Link
        to="/projects"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {project.category?.name && <Badge variant="cyan">{project.category.name}</Badge>}
          {project.projectStatus && (
            <Badge variant="violet" className="capitalize">
              {project.projectStatus.replace('_', ' ')}
            </Badge>
          )}
          {project.startDate && (
            <span className="font-mono text-xs text-text-muted">
              {formatDateRange(project.startDate, project.completionDate, !project.completionDate)}
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl font-extrabold text-text-primary sm:text-4xl lg:text-5xl">
          {project.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-text-secondary sm:text-lg">
          {project.shortDescription}
        </p>

        {project.role && (
          <p className="mt-3 font-mono text-xs text-accent-secondary">
            Role: <span className="text-text-primary">{project.role}</span>
          </p>
        )}

        {links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    item.primary
                      ? 'bg-accent-primary text-white shadow-glow hover:bg-accent-primary-hover'
                      : 'border border-border-subtle bg-bg-card text-text-primary hover:border-accent-secondary/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </a>
              );
            })}
          </div>
        )}
      </header>

      {heroImg && (
        <div className="mb-10 overflow-hidden rounded-2xl border border-border-subtle bg-bg-card shadow-card">
          <img
            src={heroImg}
            alt={project.coverImage?.alt || project.thumbnail?.alt || project.title}
            className="max-h-[520px] w-full object-cover"
          />
        </div>
      )}

      {project.technologies?.length > 0 && (
        <Card className="mb-8">
          <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-text-secondary">
            Technologies Used
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech._id}
                className="rounded-xl border border-border-subtle bg-bg-primary px-3 py-1.5 font-mono text-xs text-text-primary"
              >
                {tech.name}
              </span>
            ))}
          </div>
        </Card>
      )}

      <div className="space-y-6">
        {project.features?.length > 0 && (
          <Card>
            <h2 className="mb-4 font-display text-xl font-bold text-text-primary">Main Features</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {project.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-text-secondary">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-secondary" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {sections.map((sec) => (
          <Card key={sec.title}>
            <h2 className="mb-3 font-display text-xl font-bold text-text-primary">{sec.title}</h2>
            <div className="whitespace-pre-line text-sm leading-relaxed text-text-secondary sm:text-base">
              {sec.content}
            </div>
          </Card>
        ))}

        {galleryImages.length > 0 && (
          <Card>
            <h2 className="mb-4 font-display text-xl font-bold text-text-primary">
              Screenshots Gallery
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {galleryImages.map((img, idx) => (
                <button
                  key={img._id || idx}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group overflow-hidden rounded-xl border border-border-subtle bg-bg-primary text-left transition hover:border-accent-primary/60"
                >
                  <img
                    src={img.url}
                    alt={img.alt || img.caption || `Screenshot ${idx + 1}`}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {img.caption && (
                    <p className="px-3 py-2 text-xs text-text-secondary">{img.caption}</p>
                  )}
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t border-border-subtle pt-12">
          <h2 className="mb-6 font-display text-2xl font-bold text-text-primary">
            Related Projects
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProjectCard key={item._id} project={item} />
            ))}
          </div>
        </section>
      )}

      {lightboxIndex !== null && (
        <LightboxModal
          images={galleryImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </div>
  );
}
