'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  Upload,
  Database,
  FileSpreadsheet,
  ArrowRight,
  Clock,
  CheckCircle2,
  Package,
  ShoppingBag,
  Megaphone,
} from 'lucide-react';

export default function DataImportExportPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (entity: string, format: 'csv' | 'xlsx') => {
    try {
      setExporting(`${entity}-${format}`);
      const res = await fetch(`/api/etl/export?entity=${entity}&format=${format}`);
      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export-${entity}-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setExporting(null);
    }
  };

  const importHistory = [
    {
      id: 'imp_001',
      fileName: 'shopify_catalog_sync_17_skus.json',
      entity: 'Products & Catalogue',
      provenance: 'SHOPIFY_SYNC',
      recordsCount: 17,
      status: 'COMPLETED',
      timestamp: '2026-10-11 17:15 IST',
    },
    {
      id: 'imp_002',
      fileName: 'sample_orders_reconciliation.csv',
      entity: 'Customer Orders',
      provenance: 'CSV_IMPORT',
      recordsCount: 4,
      status: 'COMPLETED',
      timestamp: '2026-10-11 16:30 IST',
    },
    {
      id: 'imp_003',
      fileName: 'meta_google_adspend_oct.xlsx',
      entity: 'Marketing Ad Spend',
      provenance: 'EXCEL_IMPORT',
      recordsCount: 2,
      status: 'COMPLETED',
      timestamp: '2026-10-11 15:45 IST',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Data Import & Export Center"
        subtitle="Extract raw operational records and view complete audit history of all batch ingests"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Link href="/dashboard/etl">
            <Button variant="primary" size="md" leftIcon={<Upload className="w-4 h-4" />}>
              New ETL Import Job
            </Button>
          </Link>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Export Data Section */}
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3">
            Instant Dataset Exports
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--text-primary)]">
                    Products Catalogue
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    SKUs, COGS, selling prices, stock
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 text-[11px]"
                  disabled={Boolean(exporting)}
                  onClick={() => handleExport('products', 'csv')}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  Export CSV
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 text-[11px]"
                  disabled={Boolean(exporting)}
                  onClick={() => handleExport('products', 'xlsx')}
                  leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
                >
                  Export Excel
                </Button>
              </div>
            </Card>

            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--text-primary)]">
                    Customer Orders
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Order totals, status, payment methods
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 text-[11px]"
                  disabled={Boolean(exporting)}
                  onClick={() => handleExport('orders', 'csv')}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  Export CSV
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 text-[11px]"
                  disabled={Boolean(exporting)}
                  onClick={() => handleExport('orders', 'xlsx')}
                  leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
                >
                  Export Excel
                </Button>
              </div>
            </Card>

            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--text-primary)]">
                    Marketing Ad Spend
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Campaigns, platforms, daily spend
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 text-[11px]"
                  disabled={Boolean(exporting)}
                  onClick={() => handleExport('marketing_spends', 'csv')}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  Export CSV
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 text-[11px]"
                  disabled={Boolean(exporting)}
                  onClick={() => handleExport('marketing_spends', 'xlsx')}
                  leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
                >
                  Export Excel
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Audit History Ledger */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--primary)]" />
              <h3 className="text-xs font-bold text-[var(--text-primary)]">
                Data Ingestion & Import Audit Trail
              </h3>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              {importHistory.length} recorded operations
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Import history table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Timestamp</th>
                  <th scope="col" className="p-3.5">File / Source</th>
                  <th scope="col" className="p-3.5">Entity</th>
                  <th scope="col" className="p-3.5">Provenance</th>
                  <th scope="col" className="p-3.5 text-right">Records</th>
                  <th scope="col" className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {importHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-mono text-[var(--text-muted)]">{row.timestamp}</td>
                    <td className="p-3.5 font-medium text-[var(--text-primary)]">{row.fileName}</td>
                    <td className="p-3.5">{row.entity}</td>
                    <td className="p-3.5">
                      <Badge variant="neutral" size="sm">
                        {row.provenance}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-[var(--text-primary)] text-right">
                      {row.recordsCount}
                    </td>
                    <td className="p-3.5 text-right">
                      <Badge variant="success" size="sm">
                        <CheckCircle2 className="w-3 h-3 mr-1 inline" />
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
