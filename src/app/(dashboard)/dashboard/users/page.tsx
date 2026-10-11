'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  Clock,
  CheckCircle2,
  X,
  Zap,
  MoreVertical,
  Trash2,
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Member' | 'View-Only';
  initial: string;
  color: string;
}

interface PendingInvite {
  id: string;
  email: string;
  role: string;
  sentAt: string;
}

export default function UsersAndAccessPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [members, setMembers] = useState<TeamMember[]>([
    {
      id: 'usr_1',
      name: 'George Kennedy',
      email: 'geoken199915@gmail.com',
      role: 'Owner',
      initial: 'G',
      color: 'bg-emerald-600',
    },
  ]);

  const [invites, setInvites] = useState<PendingInvite[]>([
    { id: 'inv_1', email: 'johnsonjohncy3108@gmail.com', role: 'Admin', sentAt: 'Today' },
    { id: 'inv_2', email: 'johnsonjohncy3108@gmail.com', role: 'Member', sentAt: 'Yesterday' },
    { id: 'inv_3', email: 'johnsonjohncy3108@gmail.com', role: 'Member', sentAt: '2 days ago' },
    { id: 'inv_4', email: 'johnsonjohncy3108@gmail.com', role: 'View-Only', sentAt: '3 days ago' },
    { id: 'inv_5', email: 'geoken199915@gmail.com', role: 'Admin', sentAt: '5 days ago' },
  ]);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Admin' | 'Member' | 'View-Only'>('Member');

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    const newInvite: PendingInvite = {
      id: `inv_${Date.now()}`,
      email: inviteEmail.trim(),
      role: inviteRole,
      sentAt: 'Just now',
    };

    setInvites([newInvite, ...invites]);
    setInviteEmail('');
    setIsInviteOpen(false);
  };

  const handleRevokeInvite = (id: string) => {
    setInvites(invites.filter((inv) => inv.id !== id));
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Users & Access Control"
        subtitle={`${members.length} member · ${invites.length} pending invites`}
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<UserPlus className="w-4 h-4" />}
            onClick={() => setIsInviteOpen(true)}
          >
            Invite Member
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-6xl w-full mx-auto">
        {/* Metric Cards matching screenshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              TEAM MEMBERS
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              {members.length}
            </div>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              PENDING INVITES
            </span>
            <div className="text-3xl font-bold font-mono text-amber-500">
              {invites.length}
            </div>
          </Card>
        </div>

        {/* Team Members List */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)]">
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Team members
            </h2>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {members.map((member) => (
              <div key={member.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full ${member.color} text-white font-bold text-sm flex items-center justify-center shrink-0`}
                  >
                    {member.initial}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">
                      {member.name}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] font-mono">
                      {member.email}
                    </p>
                  </div>
                </div>

                <Badge variant="success" size="md">
                  {member.role}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Pending Invitations List */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Pending invitations
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">
              {invites.length} unaccepted
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {invites.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                No pending invitations
              </div>
            ) : (
              invites.map((invite) => (
                <div
                  key={invite.id}
                  className="p-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-subtle)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    <span className="text-xs font-mono font-medium text-[var(--text-primary)] truncate">
                      {invite.email}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant="neutral" size="sm">
                      {invite.role}
                    </Badge>
                    <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">
                      {invite.sentAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRevokeInvite(invite.id)}
                      className="text-xs text-[var(--text-muted)] hover:text-rose-500 p-1 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                      title="Revoke invite"
                      aria-label="Revoke invite"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Access Explainer Callout Box matching screenshot */}
        <Card className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-xs flex items-start gap-3">
          <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-[var(--text-secondary)] leading-relaxed">
            <strong className="text-[var(--text-primary)]">How access works:</strong> The Owner has
            full control. Invited members get role-based permissions (Admin / Member / View / Edit).
            Sidebar items and pages hide automatically based on each member&apos;s role.
          </div>
        </Card>
      </main>

      {/* Invite Member Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <Card className="w-full max-w-md p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[var(--primary)]" />
                Invite Team Member
              </h3>
              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="colleague@yourbrand.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--text-primary)] block">
                  Role & Permissions
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as 'Admin' | 'Member' | 'View-Only')}
                  className="w-full p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] min-h-[44px]"
                >
                  <option value="Admin">Admin (Full edit & integration access)</option>
                  <option value="Member">Member (Orders, Products, Logistics)</option>
                  <option value="View-Only">View-Only (Read-only dashboards)</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setIsInviteOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md">
                  Send Invitation
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
