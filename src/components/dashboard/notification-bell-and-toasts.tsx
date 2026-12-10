'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface NotificationRow {
  id: string;
  category: 'inventory' | 'orders' | 'payments' | 'logistics' | 'integrations' | 'system';
  severity: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  is_read: boolean;
  is_test: boolean;
  created_at: string;
}

/**
 * Polls `/api/notifications` for unread alerts and surfaces newly arrived events
 * as bottom-right toast pop-ups without fabricating any fake alerts.
 */
export function NotificationLiveBridge() {
  const { toast } = useToast();
  const [unreadCount, setUnreadCount] = useState(0);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  const pollNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications?limit=25', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const rows: NotificationRow[] = data.notifications || [];
      setUnreadCount(data.unreadCount || 0);

      if (!initializedRef.current) {
        rows.forEach((r) => seenIdsRef.current.add(r.id));
        initializedRef.current = true;
        return;
      }

      for (const n of rows) {
        if (!seenIdsRef.current.has(n.id) && !n.is_read) {
          seenIdsRef.current.add(n.id);
          const toastType =
            n.severity === 'error' ? 'error' : n.severity === 'success' ? 'success' : 'info';
          toast({
            type: toastType,
            title: `${n.is_test ? '[TEST] ' : ''}${n.title}`,
            description: n.message,
            duration: 6000,
            action: {
              label: 'Mark Read',
              onClick: () => {
                fetch('/api/notifications', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'mark_read', id: n.id }),
                }).catch(() => {});
              },
            },
          });
        }
      }
    } catch {
      // Silent network retry on next interval
    }
  }, [toast]);

  useEffect(() => {
    pollNotifications();
    const timer = setInterval(pollNotifications, 15000);
    return () => clearInterval(timer);
  }, [pollNotifications]);

  return (
    <Link
      href="/dashboard/notifications"
      aria-label={`Notifications (${unreadCount} unread)`}
      className="fixed top-4 right-5 z-40 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-sm)] hover:border-[var(--primary)]/50 transition-colors text-xs font-semibold text-[var(--text-primary)]"
    >
      <Bell className="w-4 h-4 text-[var(--primary)]" />
      <span className="hidden sm:inline">Alerts</span>
      {unreadCount > 0 && (
        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-[var(--primary)] text-white text-[11px] font-mono font-bold">
          {unreadCount}
        </span>
      )}
    </Link>
  );
}
