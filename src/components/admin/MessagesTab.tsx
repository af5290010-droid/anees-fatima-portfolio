/**
 * Admin Messages tab: owner-only contact inbox with read/unread status and delete.
 */
import { Check, Inbox, Mail, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { ContactMessage } from '../../types/portfolio';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export function MessagesTab({
  messages,
  onToggleRead,
  onDelete,
}: {
  messages: ContactMessage[];
  onToggleRead: (id: string, read: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white">
          Inbox ({messages.length} total · {unreadCount} unread)
        </h3>
        <p className="text-xs text-slate-400">
          Contact form submissions are strictly readable only by the verified owner account.
        </p>
      </div>

      {messages.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <Inbox className="h-10 w-10 text-slate-500" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-slate-300">No messages yet</p>
          <p className="mt-1 text-xs text-slate-500">
            New inquiries from your contact form will appear here in real time.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <Card
              key={msg.id}
              className={msg.read ? 'opacity-80' : 'border-[var(--accent)]/40'}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold text-white">{msg.name}</h4>
                    {!msg.read && <Badge tone="accent">Unread</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    <a href={`mailto:${msg.email}`} className="hover:text-[var(--accent)]">
                      {msg.email}
                    </a>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{msg.service}</span>
                    {msg.budget && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>Budget: {msg.budget}</span>
                      </>
                    )}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{new Date(msg.createdAt).toLocaleString()}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={async () => {
                      await onToggleRead(msg.id, !msg.read);
                      showToast(msg.read ? 'Marked as unread' : 'Marked as read', 'info');
                    }}
                  >
                    {msg.read ? <Mail className="h-3.5 w-3.5" aria-hidden="true" /> : <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{msg.read ? 'Unread' : 'Mark Read'}</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    aria-label={`Delete message from ${msg.name}`}
                    onClick={async () => {
                      await onDelete(msg.id);
                      showToast('Message deleted', 'info');
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                {msg.message}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
