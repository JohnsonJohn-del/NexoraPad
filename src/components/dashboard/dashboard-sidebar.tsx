'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  // Top bar & actions
  X,
  Search,
  Command,
  ChevronDown,
  ChevronRight,
  LogOut,
  Sparkles,
  ExternalLink,
  // Section Icons
  LayoutDashboard,
  ShoppingBag,
  Truck,
  RotateCcw,
  Zap,
  Gauge,
  MessageSquare,
  Users,
  Package,
  Boxes,
  Warehouse,
  Store,
  ShoppingCart,
  BarChart2,
  FolderKanban,
  Calculator,
  Wallet,
  CreditCard,
  Megaphone,
  BarChart3,
  FileText,
  Gift,
  Compass,
  HeartHandshake,
  Sliders,
  BrainCircuit,
  RefreshCw,
  ArrowDownUp,
  Blocks,
  Webhook,
  Workflow,
  ShieldCheck,
  History,
  KeyRound,
  Activity,
  Lightbulb,
  LifeBuoy,
} from 'lucide-react';

export interface DashboardSidebarProps {
  brandName: string;
  userEmail: string;
  planName?: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSignOut?: () => void;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  exact?: boolean;
  tag?: string;
  description?: string;
}

interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

export function DashboardSidebar({
  brandName,
  userEmail,
  planName = 'Growth',
  isOpenMobile,
  onCloseMobile,
  onSignOut,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Navigation taxonomy covering all 38 operational modules
  const navSections: NavSection[] = useMemo(
    () => [
      {
        id: 'operations',
        label: 'Operations',
        items: [
          {
            title: 'Overview',
            href: '/dashboard',
            icon: LayoutDashboard,
            exact: true,
            description: 'Executive KPI cockpit & real-time store heartbeat',
          },
          {
            title: 'Customer Orders',
            href: '/dashboard/orders',
            icon: ShoppingBag,
            tag: 'LIVE',
            description: 'Unified order stream, line items & payment states',
          },
          {
            title: 'Fulfillment & AWBs',
            href: '/dashboard/fulfillment',
            icon: Truck,
            tag: 'SYNC',
            description: 'Courier dispatch, tracking manifests & SLA radar',
          },
          {
            title: 'Returns & QC',
            href: '/dashboard/returns-qc',
            icon: RotateCcw,
            description: 'RTO bleed, reverse logistics & inspection queue',
          },
          {
            title: 'Ops Autopilot',
            href: '/dashboard/ops-autopilot',
            icon: Zap,
            tag: 'AUTO',
            description: 'Automated COD verification & fraud firewall',
          },
          {
            title: 'Ops Insights',
            href: '/dashboard/ops-insights',
            icon: Gauge,
            description: 'MTTD dispatch velocity & courier SLA scorecard',
          },
          {
            title: 'Customer Comms',
            href: '/dashboard/communications',
            icon: MessageSquare,
            description: 'Transactional WhatsApp & SMS broadcast flows',
          },
          {
            title: 'CRM & Segments',
            href: '/dashboard/crm',
            icon: Users,
            description: 'Customer directory, RFM tiers & lifetime value',
          },
        ],
      },
      {
        id: 'catalogue',
        label: 'Catalogue & Stock',
        items: [
          {
            title: 'Products & Inventory',
            href: '/dashboard/products',
            icon: Package,
            tag: 'LIVE',
            description: 'Master SKU catalogue, variants & stock velocity',
          },
          {
            title: 'Stock Inventory',
            href: '/dashboard/inventory',
            icon: Boxes,
            description: 'Physical valuation, low-stock alerts & adjustments',
          },
          {
            title: 'Multi-Warehouses',
            href: '/dashboard/warehouses',
            icon: Warehouse,
            description: 'Regional fulfillment centers & stock distribution',
          },
          {
            title: 'Retail & POS Stores',
            href: '/dashboard/retail-stores',
            icon: Store,
            description: 'Physical retail counters & omnichannel sync',
          },
          {
            title: 'Purchase Orders',
            href: '/dashboard/purchase-orders',
            icon: ShoppingCart,
            description: 'Supplier procurement, lead times & PO status',
          },
          {
            title: 'Product Intelligence',
            href: '/dashboard/product-intelligence',
            icon: BarChart2,
            description: 'Pareto 80/20 SKU profitability & margin trends',
          },
          {
            title: 'Asset Library',
            href: '/dashboard/assets',
            icon: FolderKanban,
            description: 'Brand assets, CDN product photography & files',
          },
        ],
      },
      {
        id: 'finance',
        label: 'Finance & Commerce',
        items: [
          {
            title: 'Unit Economics & Pricing',
            href: '/dashboard/pricing-calculator',
            icon: Calculator,
            description: 'Landed COGS, contribution margin & CAC limits',
          },
          {
            title: 'Finance & Settlements',
            href: '/dashboard/finance',
            icon: Wallet,
            description: 'Net cash waterfall, gateway fees & bank deposits',
          },
          {
            title: 'SaaS Subscriptions',
            href: '/dashboard/subscriptions',
            icon: CreditCard,
            description: 'Plan tier, usage meters & billing history',
          },
        ],
      },
      {
        id: 'growth',
        label: 'Growth & Analytics',
        items: [
          {
            title: 'Marketing Ad Spend',
            href: '/dashboard/marketing',
            icon: Megaphone,
            description: 'Unified Meta/Google ad spend, blended ROAS & CPA',
          },
          {
            title: 'Blended Analytics',
            href: '/dashboard/analytics',
            icon: BarChart3,
            description: 'Cohort retention, channel attribution & trends',
          },
          {
            title: 'Business Reports',
            href: '/dashboard/business-reports',
            icon: FileText,
            description: 'Monthly P&L summaries, GST tax sheets & audits',
          },
          {
            title: 'Influencer Attribution',
            href: '/dashboard/influencer-collab',
            icon: Sparkles,
            description: 'Creator partnerships, coupon codes & affiliate GMV',
          },
          {
            title: 'Referral Programs',
            href: '/dashboard/referrals',
            icon: Gift,
            description: 'Viral referral loops & customer advocate tiers',
          },
          {
            title: 'Market Intelligence',
            href: '/dashboard/market-intelligence',
            icon: Compass,
            description: 'D2C sector benchmarks & competitor pricing index',
          },
          {
            title: 'Brand Health & NPS',
            href: '/dashboard/brand-health',
            icon: HeartHandshake,
            description: 'Net Promoter Score, refund rate & customer sentiment',
          },
          {
            title: 'What-If Simulator',
            href: '/dashboard/what-if-simulator',
            icon: Sliders,
            description: 'Interactive profit sandbox for RTO & ad scaling',
          },
          {
            title: 'AI Co-founder',
            href: '/dashboard/ai-cofounder',
            icon: BrainCircuit,
            tag: 'GENAI',
            description: 'Autonomous recommendations & operational playbooks',
          },
        ],
      },
      {
        id: 'etl',
        label: 'Data & ETL',
        items: [
          {
            title: 'ETL Studio',
            href: '/dashboard/etl',
            icon: RefreshCw,
            tag: 'STUDIO',
            description: 'CSV/Excel mapping engine, type casting & batch load',
          },
          {
            title: 'Import & Export Hub',
            href: '/dashboard/data-import-export',
            icon: ArrowDownUp,
            description: 'Instant data downloads & immutable migration trail',
          },
        ],
      },
      {
        id: 'channels',
        label: 'Channels & Automation',
        items: [
          {
            title: 'Connected Platforms',
            href: '/dashboard/integrations',
            icon: Blocks,
            tag: 'LIVE',
            description: 'Shopify Admin API, Meta Graph & payment gateways',
          },
          {
            title: 'API & Webhooks',
            href: '/dashboard/api-webhooks',
            icon: Webhook,
            description: 'Inbound delivery streams & HMAC SHA-256 verification',
          },
          {
            title: 'Rule Engine',
            href: '/dashboard/rule-engine',
            icon: Workflow,
            description: 'Event-driven triggers, conditional filters & actions',
          },
        ],
      },
      {
        id: 'workspace',
        label: 'Workspace & Admin',
        items: [
          {
            title: 'Team & Access Control',
            href: '/dashboard/users',
            icon: Users,
            description: 'Member roles, pending invitations & security grants',
          },
          {
            title: 'Security Audit Logs',
            href: '/dashboard/activity-log',
            icon: History,
            description: 'Actor-attributed events & tamper-evident record',
          },
          {
            title: 'API Credentials Vault',
            href: '/dashboard/credentials',
            icon: KeyRound,
            description: 'AES-256 encrypted tokens & client keys',
          },
          {
            title: 'Real-Time Event Stream',
            href: '/dashboard/event-stream',
            icon: Activity,
            description: 'Live system telemetry, pipeline ticks & query latency',
          },
          {
            title: 'Feature Requests',
            href: '/dashboard/feature-requests',
            icon: Lightbulb,
            description: 'Community roadmap voting & capability queue',
          },
          {
            title: 'Support & SLAs',
            href: '/dashboard/support',
            icon: LifeBuoy,
            description: 'Direct engineering incident triage & 24/7 SLAs',
          },
        ],
      },
    ],
    []
  );

  // Flattened items for Quick Search
  const allNavItems = useMemo(() => {
    return navSections.flatMap((section) =>
      section.items.map((item) => ({
        ...item,
        sectionLabel: section.label,
      }))
    );
  }, [navSections]);

  // Section collapse state: default all sections to open
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  // Quick Search Dialog state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener for ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auto-focus search input when search modal opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      setSelectedIndex(0);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const toggleSection = (id: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filtered items in Quick Search
  const filteredSearchItems = useMemo(() => {
    if (!searchQuery.trim()) return allNavItems;
    const q = searchQuery.toLowerCase().trim();
    return allNavItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.sectionLabel.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))
    );
  }, [allNavItems, searchQuery]);

  // Keyboard navigation within Quick Search modal
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredSearchItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev === 0 ? Math.max(0, filteredSearchItems.length - 1) : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredSearchItems[selectedIndex];
      if (target) {
        setSearchOpen(false);
        onCloseMobile();
        router.push(target.href);
      }
    }
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] w-64 md:w-68 select-none">
      {/* 1. Header & Brand Block */}
      <div className="p-4 pb-3 border-b border-[var(--border-subtle)] shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ scale: 1.08, rotate: [0, -4, 4, 0] }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="w-8 h-8 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-bold text-sm shadow-sm cursor-pointer select-none"
            >
              N
            </motion.div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-[var(--text-primary)] leading-tight">
                Nexora<span className="text-[var(--primary)]">Pad</span>
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-medium">
                Unified Commerce OS
              </span>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onCloseMobile}
            whileTap={{ scale: 0.92 }}
            className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Quick Search Trigger Bar */}
        <motion.button
          type="button"
          onClick={() => setSearchOpen(true)}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="mt-3 w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--primary)] transition-colors" />
            <span className="text-[11px]">Quick Search...</span>
          </div>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-muted)] group-hover:border-[var(--primary)]/40 transition-colors">
            ⌘K
          </kbd>
        </motion.button>
      </div>

      {/* 2. Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 scrollbar-thin">
        {navSections.map((section) => {
          const isCollapsed = !!collapsedSections[section.id];
          return (
            <div key={section.id} className="space-y-0.5">
              {/* Category Header */}
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold tracking-wider uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors group cursor-pointer"
              >
                <span>{section.label}</span>
                <motion.span
                  animate={{ rotate: isCollapsed ? 0 : 90 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] flex items-center justify-center"
                >
                  <ChevronRight className="w-3 h-3" />
                </motion.span>
              </button>

              {/* Items List */}
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    key="section-items"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.22 }}
                    className="overflow-hidden space-y-0.5 pt-0.5"
                  >
                    {section.items.map((item) => {
                      const isActive = item.exact
                        ? pathname === item.href
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                      const Icon = item.icon;

                      return (
                        <motion.div
                          key={item.href}
                          whileHover={!isActive ? { x: 3 } : undefined}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                          className="relative"
                        >
                          <Link
                            href={item.href}
                            onClick={onCloseMobile}
                            className={cn(
                              'flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 min-h-[36px] group relative',
                              isActive
                                ? 'text-white font-semibold'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]/70'
                            )}
                          >
                            {isActive && (
                              <motion.div
                                layoutId="active-sidebar-pill"
                                className="absolute inset-0 bg-[var(--primary)] rounded-lg -z-10 shadow-xs"
                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                              />
                            )}

                            <div className="flex items-center gap-2.5 min-w-0 z-10">
                              <Icon
                                className={cn(
                                  'w-4 h-4 shrink-0 transition-colors',
                                  isActive
                                    ? 'text-white'
                                    : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                                )}
                              />
                              <span className="truncate">{item.title}</span>
                            </div>

                            {item.tag && (
                              <motion.span
                                whileHover={{ scale: 1.06 }}
                                className={cn(
                                  'text-[9px] font-mono font-bold px-1.5 py-0.2 rounded shrink-0 tracking-tight z-10',
                                  isActive
                                    ? 'bg-white/20 text-white'
                                    : item.tag === 'LIVE' || item.tag === 'SYNC'
                                    ? 'bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)]'
                                    : item.tag === 'STUDIO'
                                    ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                    : item.tag === 'GENAI'
                                    ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                                    : 'bg-white dark:bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                                )}
                              >
                                {item.tag}
                              </motion.span>
                            )}
                          </Link>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* 3. Footer Rail Status & Merchant Account */}
      <div className="p-3 border-t border-[var(--border-subtle)] shrink-0 space-y-2 bg-[var(--bg-surface)]">
        {/* Real-time Heartbeat Banner */}
        <div className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Live sync active
            </span>
          </div>
          <span className="text-[10px] text-[var(--text-muted)] font-mono">v2.4</span>
        </div>

        {/* Merchant Card */}
        <motion.div
          whileHover={{ y: -1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
        >
          <Link
            href="/dashboard/profile"
            onClick={onCloseMobile}
            className="flex items-center gap-2 min-w-0 flex-1 group"
          >
            <motion.div
              whileHover={{ scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] font-bold text-xs flex items-center justify-center shrink-0 border border-[var(--primary)]/20"
            >
              {brandName ? brandName.charAt(0).toUpperCase() : 'M'}
            </motion.div>
            <div className="truncate flex-1 min-w-0">
              <p className="text-xs font-bold truncate text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
                {brandName || 'Milele Forever'}
              </p>
              <p className="text-[10px] text-[var(--text-muted)] truncate">
                {planName || 'BETA full access'}
              </p>
            </div>
          </Link>

          {onSignOut && (
            <motion.button
              type="button"
              onClick={onSignOut}
              whileTap={{ scale: 0.92 }}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </motion.div>
      </div>
    </div>
  );

  return (
    <>
      {/* Persistent Desktop Rail */}
      <aside className="hidden md:block shrink-0 sticky top-0 h-[100dvh]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpenMobile && (
          <div
            role="dialog"
            aria-modal="true"
            className="md:hidden fixed inset-0 z-50 flex"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={onCloseMobile}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 32 }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Quick Search (⌘K) Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            key="search-modal-backdrop"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              key="search-modal-dialog"
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={handleSearchKeyDown}
            >
              {/* Search Input Bar */}
              <div className="p-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
                <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  placeholder="Search all 38 modules, metrics, tools & datasets..."
                  className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Results List */}
              <div className="overflow-y-auto p-2 space-y-1 flex-1">
                {filteredSearchItems.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                    No modules match &quot;{searchQuery}&quot;
                  </div>
                ) : (
                  filteredSearchItems.map((item, index) => {
                    const Icon = item.icon;
                    const isSelected = index === selectedIndex;

                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                        onClick={() => {
                          setSearchOpen(false);
                          onCloseMobile();
                          router.push(item.href);
                        }}
                        className={cn(
                          'w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer',
                          isSelected
                            ? 'bg-[var(--primary)] text-white'
                            : 'hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]'
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={cn(
                              'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                            )}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                'font-bold truncate text-xs',
                                isSelected ? 'text-white' : 'text-[var(--text-primary)]'
                              )}
                            >
                              {item.title}
                            </p>
                            {item.description && (
                              <p
                                className={cn(
                                  'text-[11px] truncate',
                                  isSelected ? 'text-white/80' : 'text-[var(--text-muted)]'
                                )}
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={cn(
                              'text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider',
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                            )}
                          >
                            {item.sectionLabel}
                          </span>
                          <ChevronRight
                            className={cn(
                              'w-3.5 h-3.5',
                              isSelected ? 'text-white' : 'text-[var(--text-muted)]'
                            )}
                          />
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </div>

              {/* Search Footer Hints */}
              <div className="p-2.5 px-4 bg-[var(--bg-surface-subtle)] border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <div className="flex items-center gap-3">
                  <span>
                    <kbd className="px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[10px] font-mono">
                      ↑
                    </kbd>{' '}
                    <kbd className="px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[10px] font-mono">
                      ↓
                    </kbd>{' '}
                    Navigate
                  </span>
                  <span>
                    <kbd className="px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[10px] font-mono">
                      Enter
                    </kbd>{' '}
                    Open
                  </span>
                  <span>
                    <kbd className="px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[10px] font-mono">
                      Esc
                    </kbd>{' '}
                    Close
                  </span>
                </div>
                <span className="font-semibold text-[var(--primary)]">
                  38 Operational Modules
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
