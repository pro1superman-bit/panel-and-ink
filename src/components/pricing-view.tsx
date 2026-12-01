"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle,
  Info,
  LockSimple,
  ShieldCheck,
  Sparkle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import type { UiStrings } from "@/lib/i18n";
import {
  PAYMENT_ERROR_STATES,
  createIdempotencyKey,
  logOperationalEvent,
  runIdempotentOperation,
  type GuidedStateMessage,
} from "@/lib/reliability";

export type PaidPlanId = "creator-plus" | "studio-pro" | "publisher-guild";

interface PlanDefinition {
  id: "free" | PaidPlanId;
  name: string;
  badge: string;
  monthlyPrice: number;
  yearlyMonthlyPrice: number;
  yearlyTotal: number;
  tagline: string;
  limits: string;
  features: string[];
  isFree?: boolean;
  recommended?: boolean;
}

export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Drafting Table",
    badge: "FREE · ACTIVE NOW",
    monthlyPrice: 0,
    yearlyMonthlyPrice: 0,
    yearlyTotal: 0,
    tagline: "Complete solo comic studio running privately in your browser. No credit card required.",
    limits: "Local browser storage (~50–250 MB) · 12 MB studio import · 20 MB converter · Local exports.",
    isFree: true,
    features: [
      "Unlimited local projects, episodes, scenes, script & notes",
      "Stylus & hand-drawing Ink Studio (8 brushes + Sketch & Ink layers)",
      "Customizable lighting, custom hex UI colors, 6 languages & reusable styles",
      "6-destination exports (WEBTOON, Tapas, GlobalComix, Instagram, X/Bluesky, PDF)",
      "Phone readability & WCAG contrast audits, promo cards & checklists",
      "Browser-only image converter/compressor & full JSON backups",
    ],
  },
  {
    id: "creator-plus",
    name: "Creator Plus",
    badge: "PAID · PLANNED",
    monthlyPrice: 7,
    yearlyMonthlyPrice: 5,
    yearlyTotal: 60,
    tagline: "For serialized solo creators working across iPad, phone, and desktop.",
    limits: "10 GB encrypted cloud storage · 1 creator seat · Planned / payment provider not connected.",
    features: [
      "Everything in Drafting Table (Free)",
      "Encrypted cloud sync across iPad, phone & desktop (Planned)",
      "Custom TTF/OTF comic lettering font library sync (Planned)",
      "Automated daily cloud project snapshots & recovery (Planned)",
      "One-click multi-episode ZIP archive exports (Planned)",
    ],
  },
  {
    id: "studio-pro",
    name: "Studio Pro",
    badge: "PAID · PLANNED",
    monthlyPrice: 16,
    yearlyMonthlyPrice: 12,
    yearlyTotal: 144,
    tagline: "For creator duos and small teams collaborating on weekly episodes.",
    limits: "50 GB cloud storage · Up to 3 seats · Planned / payment provider not connected.",
    recommended: true,
    features: [
      "Everything in Creator Plus (Planned)",
      "Up to 3 collaborators (artist, letterer, colorist, editor) (Planned)",
      "Pinned panel review comments & episode version history (Planned)",
      "Direct partner publishing APIs where platforms allow OAuth (Planned)",
      "Shared series style books & lettering guides (Planned)",
    ],
  },
  {
    id: "publisher-guild",
    name: "Publisher / Guild",
    badge: "PAID · PLANNED",
    monthlyPrice: 39,
    yearlyMonthlyPrice: 31,
    yearlyTotal: 372,
    tagline: "For indie comic collectives, anthologies, and multi-series studios.",
    limits: "250 GB cloud storage · Unlimited seats · Planned / payment provider not connected.",
    features: [
      "Everything in Studio Pro (Planned)",
      "Unlimited team seats & role permissions across series (Planned)",
      "Multi-language anthology localization workspaces (Planned)",
      "Priority batch export & print-ready CMYK PDF pipelines (Planned)",
      "Release schedule calendar sync for studio teams (Planned)",
    ],
  },
];

export interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  highlightedFeature?: string;
  initialPlanId?: PaidPlanId;
}

export function UpgradeDialog({
  open,
  onClose,
  highlightedFeature,
  initialPlanId = "studio-pro",
}: UpgradeDialogProps) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<PaidPlanId>(initialPlanId);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<GuidedStateMessage | null>(null);

  const idempotencyKey = useMemo(
    () => createIdempotencyKey(`checkout_${selectedPlanId}_${billing}`),
    [selectedPlanId, billing]
  );

  if (!open) return null;

  const paidPlans = PLANS.filter((p) => !p.isFree) as Array<PlanDefinition & { id: PaidPlanId }>;
  const activePlan = paidPlans.find((p) => p.id === selectedPlanId) || paidPlans[1];
  const totalDue = billing === "monthly" ? `$${activePlan.monthlyPrice}.00` : `$${activePlan.yearlyTotal}.00`;
  const periodLabel = billing === "monthly" ? "Monthly (renews every month)" : "Annual (renews every 12 months)";

  const handlePrototypeCheckout = async () => {
    const op = await runIdempotentOperation(idempotencyKey, async () => {
      setCheckoutBusy(true);
      await new Promise((r) => setTimeout(r, 380));
      logOperationalEvent(
        "info",
        "billing",
        `Checkout prototype reviewed for ${activePlan.id} (${billing}). Provider not connected.`
      );
      setCheckoutNotice({
        id: "checkout-not-connected",
        label: "Payment provider not connected",
        severity: "info",
        temporary: true,
        message: "Payment checkout is not connected in this prototype—no payment details were collected and no charge was made.",
        nextStep:
          "When billing launches, checkout will open via a trusted hosted payment provider and paid features will activate only after provider confirmation.",
        recoveryAction: "Return to Free workspace",
      });
      setCheckoutBusy(false);
    });

    if (op.duplicate) {
      setCheckoutNotice(PAYMENT_ERROR_STATES.find((s) => s.id === "duplicate-attempt") || null);
    }
  };

  const activeMessage = checkoutNotice;

  return (
    <div className="pi-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="upgrade-dialog-title">
      <div className="pi-modal-card pi-crop-frame" style={{ maxWidth: 600, maxHeight: "92vh", overflowY: "auto" }}>
        <div className="pi-modal-head">
          <div>
            <div className="pi-kicker pi-mono" style={{ marginBottom: 4 }}>
              <Sparkle size={14} className="pi-icon" />
              {activePlan.name.toUpperCase()} · CHECKOUT PROTOTYPE (PLANNED)
            </div>
            <h2 id="upgrade-dialog-title" style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>
              Review Plan &amp; Terms Before Checkout
            </h2>
          </div>
          <button type="button" className="pi-icon-btn" aria-label="Close plan dialog" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {highlightedFeature && (
          <div className="pi-notice" style={{ marginTop: 0, marginBottom: 12 }}>
            <strong>{highlightedFeature}</strong> is included in our planned paid tiers.
          </div>
        )}

        <div className="pi-chip-row" style={{ marginBottom: 12 }}>
          {paidPlans.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pi-dest-chip ${selectedPlanId === p.id ? "is-selected" : ""}`}
              onClick={() => {
                setSelectedPlanId(p.id);
                setCheckoutNotice(null);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Clear Pre-Checkout Summary */}
        <div className="pi-billing-toggle">
          <div className="pi-segmented" role="group" aria-label="Billing period">
            <button type="button" className={billing === "monthly" ? "is-active" : ""} onClick={() => setBilling("monthly")}>
              Monthly
            </button>
            <button type="button" className={billing === "yearly" ? "is-active" : ""} onClick={() => setBilling("yearly")}>
              Yearly (Save ~24%)
            </button>
          </div>
          <div className="pi-price-readout">
            <span className="pi-price-num">{totalDue}</span>
            <span className="pi-muted" style={{ fontSize: 12 }}>{periodLabel}</span>
          </div>
        </div>

        <div className="pi-design-group" style={{ fontSize: 12.5 }}>
          <div className="pi-label">Renewal, Trial &amp; Cancellation Terms</div>
          <ul style={{ margin: "4px 0 0 18px", padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
            <li><strong>No hidden trial charges:</strong> No card is ever required for the Free Drafting Table plan.</li>
            <li><strong>Hosted provider security:</strong> Panel &amp; Ink never stores full card numbers or security codes.</li>
            <li><strong>Cancel anytime:</strong> Cancel before your next renewal date in Billing Settings; paid access continues through the paid period.</li>
            <li><strong>Work always preserved:</strong> Failed renewals or cancellations never delete your comic projects—you can always view and export your work locally.</li>
          </ul>
        </div>

        <ul className="pi-plan-list">
          {activePlan.features.map((item) => (
            <li key={item}>
              <Check size={15} className="pi-icon" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {activeMessage && (
          <div
            className={`pi-inline-card is-${activeMessage.severity}`}
            role={activeMessage.severity === "attention" ? "alert" : "status"}
            aria-live="polite"
            style={{ marginBottom: 12 }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 13.5 }}>
              {activeMessage.severity === "success" && <CheckCircle size={16} className="pi-icon" />}
              {activeMessage.severity === "attention" && <WarningCircle size={16} className="pi-icon" />}
              {activeMessage.severity === "info" && <Info size={16} className="pi-icon" />}
              <span>{activeMessage.message}</span>
            </div>
            <p style={{ margin: "5px 0 0", fontSize: 12.5 }}>{activeMessage.nextStep}</p>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
          <span className="pi-mono pi-muted" style={{ fontSize: 11 }}>
            <LockSimple size={12} className="pi-icon" /> Billing coming soon · No card collected
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="pi-btn pi-btn-secondary pi-btn-sm"
              disabled={checkoutBusy}
              onClick={() => void handlePrototypeCheckout()}
            >
              {checkoutBusy ? "Checking..." : "Check Availability"}
            </button>
            <button type="button" className="pi-btn pi-btn-primary pi-btn-sm" onClick={onClose}>
              Back to Free Workspace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PricingView({
  t,
  onOpenUpgrade,
}: {
  t: UiStrings;
  onOpenUpgrade: (feature?: string, planId?: PaidPlanId) => void;
}) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section className="pi-view-section">
      <div className="pi-view-header">
        <div>
          <div className="pi-kicker pi-mono">{t.pricingKicker}</div>
          <h1 className="pi-view-title">{t.pricingTitle}</h1>
          <p className="pi-muted" style={{ margin: "6px 0 0", maxWidth: "72ch" }}>
            Everything currently working in Panel &amp; Ink runs locally in your browser for{" "}
            <strong>Free</strong>—no credit card or account required. All three paid tiers are clearly labeled{" "}
            <strong>Planned</strong> and never collect payment details until a trusted hosted payment provider is connected.
          </p>
        </div>
        <div className="pi-segmented" role="group" aria-label="Pricing billing toggle">
          <button type="button" className={billing === "monthly" ? "is-active" : ""} onClick={() => setBilling("monthly")}>
            Monthly
          </button>
          <button type="button" className={billing === "yearly" ? "is-active" : ""} onClick={() => setBilling("yearly")}>
            Annual (Save ~24%)
          </button>
        </div>
      </div>

      {/* Honest Billing & Creator Safety Guarantees */}
      <div className="pi-notice" style={{ marginTop: 0, marginBottom: 18 }}>
        <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ShieldCheck size={15} className="pi-icon" /> Creator Billing Commitments:
        </strong>{" "}
        Free plan stays genuinely useful without a card · Payment details are requested only after selecting a paid plan and reviewing renewal/cancellation terms · Failed payments never delete your comic projects or block local exports.
      </div>

      <div className="pi-pricing-grid-4">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`pi-module pi-crop-frame pi-plan-card ${plan.isFree ? "is-current" : ""} ${
              plan.recommended ? "is-featured" : ""
            }`}
          >
            <div className="pi-plan-badge-row">
              <span className={`pi-tier-badge pi-mono ${plan.isFree ? "is-free" : "is-planned"}`}>
                {plan.badge}
              </span>
              {plan.recommended && (
                <span className="pi-mono" style={{ fontSize: 10.5, fontWeight: 800, color: "var(--accent)" }}>
                  MOST POPULAR (PLANNED)
                </span>
              )}
            </div>
            <h2 style={{ margin: "10px 0 4px", fontSize: 21, fontWeight: 800 }}>{plan.name}</h2>
            <div className="pi-price-line">
              <span className="pi-price-num">
                ${billing === "monthly" ? plan.monthlyPrice : plan.yearlyMonthlyPrice}
              </span>
              <span className="pi-muted" style={{ fontSize: 12.5 }}>
                {plan.isFree
                  ? "forever · no card required"
                  : billing === "monthly"
                    ? "/ mo · planned"
                    : `/ mo ($${plan.yearlyTotal}/yr)`}
              </span>
            </div>
            <p className="pi-muted" style={{ margin: "6px 0 12px", fontSize: 13 }}>{plan.tagline}</p>

            <ul className="pi-plan-list">
              {plan.features.map((f) => (
                <li key={f}>
                  {plan.isFree ? <Check size={14} className="pi-icon" /> : <Info size={14} className="pi-icon" />}
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="pi-plan-limits pi-mono">{plan.limits}</div>

            {!plan.isFree && (
              <button
                type="button"
                className="pi-btn pi-btn-secondary pi-btn-sm"
                style={{ width: "100%", marginTop: 12 }}
                onClick={() => onOpenUpgrade(`${plan.name} Plan Review`, plan.id as PaidPlanId)}
              >
                Review {plan.name} Plan
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
