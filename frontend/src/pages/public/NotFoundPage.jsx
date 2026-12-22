import { Link } from 'react-router-dom';
import { ArrowLeft, Terminal } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-primary/40 bg-accent-primary/15 text-accent-primary shadow-glow">
        <Terminal className="h-7 w-7" />
      </div>
      <p className="font-mono text-sm text-accent-secondary">ERROR 404</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold text-text-primary">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-text-secondary">
        The route you requested does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-accent-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </Link>
    </div>
  );
}
