'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FolderArchive,
  Image as ImageIcon,
  Upload,
  Copy,
  Check,
  Search,
  ExternalLink,
} from 'lucide-react';

interface MediaAsset {
  id: string;
  name: string;
  sku: string;
  url: string;
  size: string;
  type: string;
}

export default function AssetRepositoryPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const assets: MediaAsset[] = [
    {
      id: 'ast_1',
      name: 'Oversized Tee Black - Studio Front',
      sku: 'TEE-BLK-001',
      url: 'https://cdn.shopify.com/s/files/1/0812/3456/products/tee-black-front.jpg',
      size: '2.4 MB',
      type: 'image/jpeg',
    },
    {
      id: 'ast_2',
      name: 'Oversized Tee Black - Lifestyle Model',
      sku: 'TEE-BLK-001',
      url: 'https://cdn.shopify.com/s/files/1/0812/3456/products/tee-black-model.jpg',
      size: '3.8 MB',
      type: 'image/jpeg',
    },
    {
      id: 'ast_3',
      name: 'Classic White Hoodie - Flat Lay',
      sku: 'HOD-WHT-002',
      url: 'https://cdn.shopify.com/s/files/1/0812/3456/products/hoodie-white-flat.jpg',
      size: '1.9 MB',
      type: 'image/jpeg',
    },
  ];

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = assets.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Asset Repository & Media CDN"
        subtitle="Central digital asset management (DAM): high-resolution product photography, campaign creatives, and packaging artwork"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button variant="primary" size="md" leftIcon={<Upload className="w-4 h-4" />}>
            Upload Asset
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-72">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by SKU or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
          </div>

          <span className="text-xs text-[var(--text-muted)] font-mono">
            {filtered.length} assets available
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ast) => (
            <Card
              key={ast.id}
              className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="h-40 rounded-xl bg-[var(--bg-surface-subtle)] flex items-center justify-center border border-[var(--border-subtle)]">
                  <ImageIcon className="w-10 h-10 text-[var(--text-muted)] opacity-40" />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral" size="sm">
                    {ast.sku}
                  </Badge>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">{ast.size}</span>
                </div>

                <h3 className="text-xs font-bold text-[var(--text-primary)] line-clamp-1">
                  {ast.name}
                </h3>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleCopy(ast.id, ast.url)}
                  className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
                >
                  {copiedId === ast.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy CDN Link</span>
                    </>
                  )}
                </button>

                <Badge variant="info" size="sm">
                  CDN Synced
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
