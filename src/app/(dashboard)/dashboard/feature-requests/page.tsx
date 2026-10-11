'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Sparkles,
  ThumbsUp,
  MessageSquare,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  Hammer,
  Search,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

interface FeatureRequest {
  id: string;
  title: string;
  description: string;
  status: 'UNDER_REVIEW' | 'PLANNED' | 'IN_DEVELOPMENT' | 'SHIPPED';
  category: 'Integrations' | 'Analytics' | 'Operations' | 'Finance' | 'Automation';
  votes: number;
  hasVoted: boolean;
  commentsCount: number;
  submittedBy: string;
  submittedDate: string;
}

export default function FeatureRequestsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<'Integrations' | 'Analytics' | 'Operations' | 'Finance' | 'Automation'>('Integrations');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [features, setFeatures] = useState<FeatureRequest[]>([
    {
      id: 'feat_1',
      title: 'Amazon SP-API Multi-Channel Sync',
      description: 'Synchronize FBA and FBM order flows alongside Shopify to calculate unified blended brand net margin across channels.',
      status: 'IN_DEVELOPMENT',
      category: 'Integrations',
      votes: 42,
      hasVoted: false,
      commentsCount: 9,
      submittedBy: 'George Kennedy',
      submittedDate: 'Oct 4, 2026',
    },
    {
      id: 'feat_2',
      title: 'TikTok Shop Ingestion & Creator Affiliate GMV',
      description: 'Direct ingestion of TikTok Shop order streams and automatic deduction of creator affiliate commissions at SKU level.',
      status: 'PLANNED',
      category: 'Integrations',
      votes: 31,
      hasVoted: true,
      commentsCount: 5,
      submittedBy: 'Johnson',
      submittedDate: 'Oct 6, 2026',
    },
    {
      id: 'feat_3',
      title: 'Multi-GSTN Warehouse Tax Invoicing Auto-Split',
      description: 'Automatic splitting of dispatch tax invoices based on state origin fulfillment center to maintain clean compliance with state GST rules.',
      status: 'UNDER_REVIEW',
      category: 'Finance',
      votes: 19,
      hasVoted: false,
      commentsCount: 3,
      submittedBy: 'Operations Team',
      submittedDate: 'Oct 8, 2026',
    },
    {
      id: 'feat_4',
      title: 'Automated WhatsApp Re-Order Trigger at 80% Product Consumption',
      description: 'Predictive consumable replenishment WhatsApp push notifications triggered by average re-order cadence.',
      status: 'PLANNED',
      category: 'Automation',
      votes: 27,
      hasVoted: false,
      commentsCount: 4,
      submittedBy: 'Marketing Lead',
      submittedDate: 'Oct 9, 2026',
    },
    {
      id: 'feat_5',
      title: 'Custom Courier SFTP & Webhook Ingestion Engine',
      description: 'Allow merchants with direct contracts (Bluedart B2B, Ecom Express Enterprise) to ingest raw tracking webhooks without aggregator middle-layers.',
      status: 'SHIPPED',
      category: 'Operations',
      votes: 56,
      hasVoted: true,
      commentsCount: 14,
      submittedBy: 'Edison',
      submittedDate: 'Sep 28, 2026',
    },
  ]);

  const handleToggleVote = (id: string) => {
    setFeatures((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextVoted = !item.hasVoted;
          return {
            ...item,
            hasVoted: nextVoted,
            votes: nextVoted ? item.votes + 1 : item.votes - 1,
          };
        }
        return item;
      })
    );
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    const newReq: FeatureRequest = {
      id: `feat_${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim(),
      status: 'UNDER_REVIEW',
      category: newCategory,
      votes: 1,
      hasVoted: true,
      commentsCount: 0,
      submittedBy: 'Current Operator',
      submittedDate: 'Just now',
    };

    setFeatures([newReq, ...features]);
    setNewTitle('');
    setNewDesc('');
    setIsSubmitting(false);
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 4000);
  };

  const getStatusBadge = (status: FeatureRequest['status']) => {
    switch (status) {
      case 'SHIPPED':
        return (
          <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1 font-semibold text-[11px]">
            <CheckCircle2 className="w-3 h-3" /> Shipped
          </Badge>
        );
      case 'IN_DEVELOPMENT':
        return (
          <Badge className="bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center gap-1 font-semibold text-[11px]">
            <Hammer className="w-3 h-3" /> In Development
          </Badge>
        );
      case 'PLANNED':
        return (
          <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1 font-semibold text-[11px]">
            <Clock className="w-3 h-3" /> Planned
          </Badge>
        );
      case 'UNDER_REVIEW':
      default:
        return (
          <Badge className="bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)] flex items-center gap-1 font-semibold text-[11px]">
            <Sparkles className="w-3 h-3" /> Under Review
          </Badge>
        );
    }
  };

  const filteredFeatures = features.filter((item) => {
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[var(--bg-surface-subtle)] flex flex-col">
      <DashboardHeader
        title="Feature Requests & Roadmap"
        subtitle="Community-driven D2C capability roadmap, voting queue, and feature tracking"
        onOpenMobileSidebar={onOpenMobileSidebar}
      />

      <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
        {submitSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Your feature request has been submitted to the product review board!
          </div>
        )}

        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                type="text"
                placeholder="Search ideas, connectors, workflows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-[var(--bg-surface)] border-[var(--border-subtle)] text-xs h-10"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-[var(--bg-surface)] p-1 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold">
              {(['ALL', 'UNDER_REVIEW', 'PLANNED', 'IN_DEVELOPMENT', 'SHIPPED'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    filterStatus === st
                      ? 'bg-[var(--primary)] text-white shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {st === 'ALL'
                    ? 'All'
                    : st === 'UNDER_REVIEW'
                    ? 'Review'
                    : st === 'PLANNED'
                    ? 'Planned'
                    : st === 'IN_DEVELOPMENT'
                    ? 'Building'
                    : 'Shipped'}
                </button>
              ))}
            </div>

            <Button
              onClick={() => setIsSubmitting(!isSubmitting)}
              className="bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-semibold text-xs h-10 px-4 rounded-xl flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Request Feature
            </Button>
          </div>
        </div>

        {/* Submission Form Modal/Collapsible */}
        {isSubmitting && (
          <Card className="p-6 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl shadow-sm">
            <h3 className="text-base font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
              Submit a New Feature Request
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Describe the business capability, external integration, or operational workflow your brand needs.
            </p>

            <form onSubmit={handleCreateRequest} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">Feature Title</label>
                  <Input
                    required
                    placeholder="e.g., Return Prime Instant Refund Ingestion"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-xs h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full h-10 px-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-hidden"
                  >
                    <option value="Integrations">Integrations & Connectors</option>
                    <option value="Analytics">Analytics & BI</option>
                    <option value="Operations">Operations & Logistics</option>
                    <option value="Finance">Finance & Unit Economics</option>
                    <option value="Automation">Automation & Rules</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">Detailed Description & Use Case</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain why this feature is critical, how it impacts daily operations, and which external platforms are involved."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs text-[var(--text-primary)] focus:outline-hidden resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsSubmitting(false)}
                  className="text-xs h-9 px-4 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-semibold text-xs h-9 px-5 rounded-xl"
                >
                  Submit to Board
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Feature Cards List */}
        <div className="space-y-3">
          {filteredFeatures.length === 0 ? (
            <Card className="p-12 text-center bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl">
              <Sparkles className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
              <h4 className="text-sm font-bold text-[var(--text-primary)]">No matching feature requests</h4>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Try adjusting your search criteria or submit a new proposal.
              </p>
            </Card>
          ) : (
            filteredFeatures.map((item) => (
              <Card
                key={item.id}
                className="p-5 bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl transition-all duration-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1">
                  {/* Upvote Button */}
                  <button
                    onClick={() => handleToggleVote(item.id)}
                    className={`flex flex-col items-center justify-center min-w-[52px] h-[58px] rounded-xl border transition-all ${
                      item.hasVoted
                        ? 'bg-[var(--primary)]/10 border-[var(--primary)] text-[var(--primary)] font-bold'
                        : 'bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                    title={item.hasVoted ? 'Remove upvote' : 'Upvote this request'}
                  >
                    <ThumbsUp className={`w-4 h-4 mb-1 ${item.hasVoted ? 'fill-[var(--primary)]' : ''}`} />
                    <span className="text-xs font-bold">{item.votes}</span>
                  </button>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h4>
                      <Badge variant="neutral" className="text-[10px] py-0 px-2 font-medium">
                        {item.category}
                      </Badge>
                      {getStatusBadge(item.status)}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] pt-1">
                      <span>Requested by <strong className="text-[var(--text-secondary)]">{item.submittedBy}</strong></span>
                      <span>•</span>
                      <span>{item.submittedDate}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {item.commentsCount} comments
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-8 px-3 rounded-lg border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    onClick={() => handleToggleVote(item.id)}
                  >
                    {item.hasVoted ? 'Upvoted' : 'Upvote (+1)'}
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Requirements Register Footer Banner */}
        <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            Looking for platform prerequisites, missing carrier tokens, or Meta WABA webhooks?
          </span>
          <Link
            href="/dashboard/data-import-export"
            className="text-[var(--primary)] font-semibold hover:underline flex items-center gap-1"
          >
            Missing Requirements Registry <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
