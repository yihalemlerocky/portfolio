import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layers } from 'lucide-react';
import { publicService } from '../../services/public.service';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { resolveMediaUrl } from '../../utils/format';

export default function SkillsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public', 'skills'],
    queryFn: publicService.getSkills,
  });

  const categories = data?.categories || [];
  const skills = data?.skills || [];

  const filteredSkills =
    selectedCategory === 'all'
      ? skills
      : skills.filter((s) => s.category?._id === selectedCategory || s.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SeoHead
        title="Technical Skills — Developer Portfolio"
        description="Programming languages, frontend, backend, database, and DevOps skills."
      />

      <div className="mb-10">
        <Badge variant="violet">Technical Arsenal</Badge>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-text-primary sm:text-4xl">
          Skills &amp; Technologies
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary sm:text-base">
          Organized stack of languages, frameworks, databases, and engineering tools.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-text-primary text-bg-primary'
                : 'border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setSelectedCategory(cat._id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat._id
                  ? 'bg-accent-primary text-white shadow-glow'
                  : 'border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : filteredSkills.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No skills found"
          description="Skills added and published via the admin dashboard will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredSkills.map((skill) => (
            <Card key={skill._id} hover className="flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-bg-primary font-mono text-sm font-bold text-accent-secondary">
                    {skill.iconUrl ? (
                      <img
                        src={resolveMediaUrl(skill.iconUrl)}
                        alt={skill.name}
                        className="h-6 w-6 object-contain"
                      />
                    ) : (
                      skill.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  {skill.isFeatured && <Badge variant="cyan">Featured</Badge>}
                </div>

                <h2 className="font-display text-base font-bold text-text-primary">{skill.name}</h2>
                {skill.category?.name && (
                  <p className="mt-0.5 text-xs text-accent-primary">{skill.category.name}</p>
                )}
                {skill.description && (
                  <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                    {skill.description}
                  </p>
                )}
              </div>

              {(skill.yearsLabel || skill.proficiency !== null) && (
                <div className="mt-4 border-t border-border-subtle/70 pt-3">
                  {skill.yearsLabel && (
                    <p className="font-mono text-[11px] text-text-muted">{skill.yearsLabel}</p>
                  )}
                  {typeof skill.proficiency === 'number' && (
                    <div className="mt-1.5">
                      <div className="mb-1 flex justify-between font-mono text-[11px] text-text-secondary">
                        <span>Proficiency</span>
                        <span>{skill.proficiency}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-primary">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary"
                          style={{ width: `${skill.proficiency}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
