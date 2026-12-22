import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Mail, MailOpen, Search, Trash2 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/Modals';
import { EmptyState, Skeleton } from '../../components/common/States';
import { SeoHead } from '../../components/common/SeoHead';
import { formatDate } from '../../utils/format';

export default function AdminMessagesPage() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'messages', { status, search }],
    queryFn: () =>
      adminService.messages.list({ status: status || undefined, search: search || undefined }),
  });

  const { data: activeMessage } = useQuery({
    queryKey: ['admin', 'message', selectedId],
    queryFn: async () => {
      const msg = await adminService.messages.getById(selectedId);
      queryClient.invalidateQueries({ queryKey: ['admin', 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      return msg;
    },
    enabled: Boolean(selectedId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, nextStatus }) => adminService.messages.updateStatus(id, nextStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'message', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      toast.success('Message status updated');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminService.messages.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      if (selectedId === deleteTarget?._id) setSelectedId(null);
      setDeleteTarget(null);
      toast.success('Message deleted');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const messages = data?.data || [];

  return (
    <div className="space-y-6">
      <SeoHead title="Contact Inbox — CMS Studio" />

      <div>
        <h1 className="font-display text-2xl font-extrabold text-text-primary">Contact Messages</h1>
        <p className="text-sm text-text-secondary">
          Private inbox for visitor inquiries submitted via your public contact form.
        </p>
      </div>

      <Card className="grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, subject, or message..."
            className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2.5 pl-10 pr-4 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
        >
          <option value="">All Messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>
      </Card>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : messages.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="Inbox is empty"
          description="Messages sent through your public contact form will appear here."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="divide-y divide-border-subtle/70 p-0 lg:col-span-5">
            {messages.map((msg) => (
              <button
                key={msg._id}
                type="button"
                onClick={() => setSelectedId(msg._id)}
                className={`flex w-full flex-col gap-1 p-4 text-left transition hover:bg-bg-elevated/40 ${
                  selectedId === msg._id ? 'bg-accent-primary/10' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text-primary">{msg.fullName}</span>
                  <Badge variant={msg.status === 'unread' ? 'cyan' : 'default'}>
                    {msg.status}
                  </Badge>
                </div>
                <p className="truncate text-sm font-medium text-text-primary/90">{msg.subject}</p>
                <p className="truncate text-xs text-text-muted">{msg.message}</p>
              </button>
            ))}
          </Card>

          <Card className="lg:col-span-7">
            {activeMessage ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-text-primary">
                      {activeMessage.subject}
                    </h2>
                    <p className="mt-1 text-sm text-accent-secondary">
                      {activeMessage.fullName} &lt;{activeMessage.email}&gt;
                    </p>
                    <p className="mt-1 font-mono text-xs text-text-muted">
                      {formatDate(activeMessage.createdAt, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        statusMutation.mutate({
                          id: activeMessage._id,
                          nextStatus: activeMessage.status === 'unread' ? 'read' : 'unread',
                        })
                      }
                    >
                      <MailOpen className="h-3.5 w-3.5" />
                      Mark {activeMessage.status === 'unread' ? 'Read' : 'Unread'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        statusMutation.mutate({
                          id: activeMessage._id,
                          nextStatus: 'archived',
                        })
                      }
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteTarget(activeMessage)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="whitespace-pre-line text-sm leading-relaxed text-text-primary">
                  {activeMessage.message}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-sm text-text-muted">
                Select a message from the left to read its full contents.
              </div>
            )}
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Permanently delete message from "${deleteTarget?.fullName}"?`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
