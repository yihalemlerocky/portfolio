import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { Badge } from '../common/Badge';
import { resolveMediaUrl } from '../../utils/format';

export default function ProjectCard({ project, index }) {
  const thumbUrl = resolveMediaUrl(project.thumbnail?.url || project.coverImage?.url);

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-primary/55 hover:shadow-glow"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg-secondary">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={project.thumbnail?.alt || project.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-bg-secondary via-bg-card to-accent-primary/10 font-mono text-xs text-text-muted">
            {project.category?.name || 'PROJECT PREVIEW'}
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2">
          {project.category?.name && (
            <Badge variant="default" className="bg-bg-primary/85 backdrop-blur-sm">
              {project.category.name}
            </Badge>
          )}
          {project.isFeatured && (
            <Badge variant="violet" className="bg-bg-primary/85 backdrop-blur-sm">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            {typeof index === 'number' && (
              <span className="font-mono text-xs text-accent-secondary">
                {String(index + 1).padStart(2, '0')}
              </span>
            )}
            <h3 className="font-display text-lg font-bold text-text-primary transition group-hover:text-accent-primary">
              {project.title}
            </h3>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-text-secondary transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-secondary" />
        </div>

        <p className="mb-4 line-clamp-2 flex-1 text-sm text-text-secondary">
          {project.shortDescription}
        </p>

        {project.technologies?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech._id || tech.name}
                className="rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono text-[11px] text-text-secondary"
              >
                {tech.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
