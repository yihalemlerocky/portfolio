import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Database, Server, Terminal, AlertTriangle, RefreshCw } from 'lucide-react';
import { fetchHealthStatus } from '../services/api';

const DESIGN_TOKENS = [
  { name: 'Primary BG', hex: '#101018' },
  { name: 'Secondary BG', hex: '#151522' },
  { name: 'Card Surface', hex: '#1C1C29' },
  { name: 'Primary Accent', hex: '#8B5CF6' },
  { name: 'Secondary Accent', hex: '#06B6D4' },
  { name: 'Border Subtle', hex: '#303041' },
];

export default function SetupStatusPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['system-health'],
    queryFn: fetchHealthStatus,
    retry: 1,
  });

  const dbConnected = Boolean(data?.data?.database?.connected);

  return (
    <div className="min-h-screen bg-bg-primary bg-grid-subtle bg-grid-36 text-text-primary">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-primary/40 bg-accent-primary/15 text-accent-primary shadow-glow">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent-secondary">
                Phase 1 Foundation
              </p>
              <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                Portfolio &amp; CMS Environment Check
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-4 py-2 text-sm font-medium text-text-primary transition hover:border-accent-primary/60 hover:bg-bg-elevated disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        </header>

        <section className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Server className="h-5 w-5 text-accent-primary" />
                <h2 className="font-display text-lg font-semibold">Backend Express API</h2>
              </div>
              {isLoading ? (
                <span className="rounded-full bg-bg-elevated px-3 py-1 font-mono text-xs text-text-secondary">
                  Checking...
                </span>
              ) : isError ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 font-mono text-xs text-red-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Offline
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Connected
                </span>
              )}
            </div>

            {isError ? (
              <p className="text-sm text-red-300">
                Could not reach backend `/api/health`: {error?.message || 'Unknown error'}
              </p>
            ) : (
              <dl className="space-y-2 text-sm text-text-secondary">
                <div className="flex justify-between">
                  <dt>Service</dt>
                  <dd className="font-mono text-text-primary">{data?.data?.service || '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Environment</dt>
                  <dd className="font-mono text-text-primary">{data?.data?.environment || '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Storage Driver</dt>
                  <dd className="font-mono text-text-primary">{data?.data?.storageDriver || '—'}</dd>
                </div>
              </dl>
            )}
          </div>

          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-accent-secondary" />
                <h2 className="font-display text-lg font-semibold">MongoDB Database</h2>
              </div>
              {isLoading ? (
                <span className="rounded-full bg-bg-elevated px-3 py-1 font-mono text-xs text-text-secondary">
                  Checking...
                </span>
              ) : dbConnected ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {data?.data?.database?.state || 'Disconnected'}
                </span>
              )}
            </div>

            <dl className="space-y-2 text-sm text-text-secondary">
              <div className="flex justify-between">
                <dt>State</dt>
                <dd className="font-mono text-text-primary">{data?.data?.database?.state || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Database Name</dt>
                <dd className="font-mono text-text-primary">
                  {data?.data?.database?.databaseName || '—'}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 shadow-card">
          <h2 className="mb-1 font-display text-lg font-semibold">Design System Tokens</h2>
          <p className="mb-5 text-sm text-text-secondary">
            Tailwind dark developer theme configured from architecture specifications and reference UI.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {DESIGN_TOKENS.map((token) => (
              <div
                key={token.name}
                className="rounded-xl border border-border-subtle bg-bg-card p-3"
              >
                <div
                  className="mb-2 h-10 w-full rounded-lg border border-white/10"
                  style={{ backgroundColor: token.hex }}
                />
                <p className="text-xs font-medium text-text-primary">{token.name}</p>
                <p className="font-mono text-[11px] text-text-secondary">{token.hex}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
