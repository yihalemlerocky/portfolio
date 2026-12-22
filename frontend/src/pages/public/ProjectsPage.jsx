import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FolderGit2, Search, Star } from 'lucide-react';
import { publicService } from '../../services/public.service';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import ProjectCard from '../../components/portfolio/ProjectCard';

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [technology, setTechnology] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const { data: filters } = useQuery({
    queryKey: ['public', 'project-filters'],
    queryFn: publicService.getProjectFilters,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public', 'projects', { search, category, technology, featuredOnly, sort, page }],
    queryFn: () =>
      publicService.getProjects({
        page,
        limit: 9,
        search: search || undefined,
        category: category || undefined,
        technology: technology || undefined,
        featured: featuredOnly ? 'true' : undefined,
        sort,
      }),
  });

  const projects = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setTechnology('');
    setFeaturedOnly(false);
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SeoHead
        title="Projects — Developer Portfolio"
        description="Explore software engineering projects, case studies, live demos, and repositories."
      />

      <div className="mb-10 text-center">
        <Badge variant="cyan">// Portfolio Showcase</Badge>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-text-primary sm:text-4xl">
          Projects Built to Solve Real Problems
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-text-secondary sm:text-base">
          Search by title or keyword, filter by category and technology, or explore featured work.
        </p>
      </div>

      {/* Category Pills */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setCategory('');
            setPage(1);
          }}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            !category
              ? 'bg-text-primary text-bg-primary'
              : 'border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary'
          }`}
        >
          All Projects
        </button>
        {(filters?.categories || []).map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => {
              setCategory(cat.slug);
              setPage(1);
            }}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              category === cat.slug
                ? 'bg-accent-primary text-white shadow-glow'
                : 'border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Controls Bar */}
      <div className="mb-8 grid gap-3 rounded-2xl border border-border-subtle bg-bg-secondary p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects by title or keyword..."
            aria-label="Search projects"
            className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
          />
        </div>

        <select
          value={technology}
          onChange={(e) => {
            setTechnology(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by technology"
          className="rounded-xl border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none lg:col-span-3"
        >
          <option value="">All Technologies</option>
          {(filters?.technologies || []).map((tech) => (
            <option key={tech._id} value={tech.slug}>
              {tech.name}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          aria-label="Sort projects"
          className="rounded-xl border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none lg:col-span-2"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="order">Custom Order</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setFeaturedOnly((prev) => !prev);
            setPage(1);
          }}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition lg:col-span-2 ${
            featuredOnly
              ? 'border-accent-primary bg-accent-primary/20 text-white'
              : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
          }`}
        >
          <Star className={`h-4 w-4 ${featuredOnly ? 'fill-current text-accent-primary' : ''}`} />
          Featured
        </button>
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No matching projects found"
          description="Try clearing your search or filter selections."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, idx) => (
              <ProjectCard key={project._id} project={project} index={idx} />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="font-mono text-xs text-text-secondary">
                Page {meta.page} of {meta.totalPages} ({meta.total} projects)
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
