import { useQuery } from '@tanstack/react-query';
import { GraduationCap } from 'lucide-react';
import { publicService } from '../../services/public.service';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { EmptyState, ErrorState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { formatDateRange } from '../../utils/format';

export default function EducationPage() {
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['public', 'education'],
    queryFn: publicService.getEducation,
  });

  return <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
    <SeoHead title="Education — Developer Portfolio" description="Education and academic background." />
    <div className="mb-10"><Badge variant="cyan">Academic Background</Badge><h1 className="mt-3 font-display text-3xl font-extrabold text-text-primary">Education</h1></div>
    {isLoading ? <Skeleton className="h-48 w-full" /> : isError ? <ErrorState onRetry={refetch} /> : items.length === 0 ? <EmptyState icon={GraduationCap} title="No education records yet" description="Education records added in the admin dashboard will appear here." /> : <div className="space-y-5">{items.map((item) => <Card key={item._id}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-xl font-bold text-text-primary">{item.degree}</h2><p className="mt-1 text-accent-secondary">{item.institutionName}</p></div><Badge>{formatDateRange(item.startDate, item.endDate, item.isCurrent)}</Badge></div>{item.fieldOfStudy && <p className="mt-2 text-sm text-text-primary">{item.fieldOfStudy}</p>}{item.location && <p className="mt-1 text-sm text-text-muted">{item.location}</p>}{item.description && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{item.description}</p>}{item.achievements?.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-text-secondary">{item.achievements.map((achievement, i) => <li key={i}>{achievement}</li>)}</ul>}</Card>)}</div>}
  </div>;
}
