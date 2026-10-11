'use client';

import React from 'react';
import { MODULE_REQUIREMENTS_REGISTRY } from '@/lib/registry/requirements-registry';
import { MissingRequirementsBanner } from '@/components/dashboard/missing-requirements-banner';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MessageSquare,
  Send,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  PhoneCall,
  Bell,
  Lock,
} from 'lucide-react';

export default function CommunicationsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const req = MODULE_REQUIREMENTS_REGISTRY['communications'];

  const templates = [
    {
      id: 'tmpl_1',
      name: 'COD Order Confirmation & Verification',
      channel: 'WhatsApp Business',
      trigger: 'Immediate on COD Order Placement',
      body: 'Hi {{customer_name}}, thank you for ordering from {{brand_name}}! Please confirm your COD order #{{order_number}} of ₹{{total_amount}} by tapping Confirm below.',
      status: 'AWAITING_WABA_CONNECT',
    },
    {
      id: 'tmpl_2',
      name: 'Courier Dispatch & Live AWB Tracking',
      channel: 'WhatsApp Business',
      trigger: 'On Shipment Dispatch (AWB Assigned)',
      body: 'Great news! Your order #{{order_number}} is on its way via {{courier}}. Track live here: {{tracking_link}}',
      status: 'AWAITING_WABA_CONNECT',
    },
    {
      id: 'tmpl_3',
      name: 'NDR Non-Delivery Address Resolution',
      channel: 'WhatsApp Business',
      trigger: 'On Courier NDR (Customer Unavailable)',
      body: 'Delivery attempted! The courier could not reach you. Please confirm your preferred delivery time or updated address to avoid RTO return.',
      status: 'AWAITING_WABA_CONNECT',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Customer Communications & Automated Messaging"
        subtitle="Automated WhatsApp & SMS customer touchpoints for COD confirmations and NDR address resolution"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Authoritative Requirements Banner */}
        <MissingRequirementsBanner requirement={req} />

        {/* Message Templates */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Automated WhatsApp Touchpoint Templates
            </h2>
            <Badge variant="neutral">3 Defined Templates</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {templates.map((t) => (
              <Card
                key={t.id}
                className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="info" size="sm">
                      {t.channel}
                    </Badge>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {t.id}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-[var(--text-primary)]">{t.name}</h3>
                  <p className="text-[11px] text-[var(--text-muted)] font-mono">
                    TRIGGER: {t.trigger}
                  </p>

                  <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] leading-relaxed italic">
                    &quot;{t.body}&quot;
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <Badge variant="warning" size="sm">
                    {t.status.replace(/_/g, ' ')}
                  </Badge>
                  <Button variant="secondary" size="sm" disabled className="text-[11px]">
                    Test Send
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
