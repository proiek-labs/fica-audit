"use client";

import { ExternalLink } from "lucide-react";
import type { PayrollPresetId } from "@/lib/presets";
import type { ServiceType } from "@/lib/ficaEngine";

interface AffiliateCard {
  id: string;
  name: string;
  url: string;
  tagline: string;
  cta: string;
}

interface AffiliateBannerProps {
  preset: PayrollPresetId;
  serviceType: ServiceType;
}

export function AffiliateBanner({ preset, serviceType }: AffiliateBannerProps) {
  const gustoUrl = (process.env.NEXT_PUBLIC_AFFILIATE_GUSTO_URL || "").trim();
  const homebaseUrl = (process.env.NEXT_PUBLIC_AFFILIATE_HOMEBASE_URL || "").trim();
  const squareUrl = (process.env.NEXT_PUBLIC_AFFILIATE_SQUARE_URL || "").trim();
  const sevenShiftsUrl = (process.env.NEXT_PUBLIC_AFFILIATE_7SHIFTS_URL || "").trim();

  const candidates: AffiliateCard[] = [];

  if ((preset === "square" || preset === "custom") && gustoUrl) {
    candidates.push({
      id: "gusto",
      name: "Gusto Payroll",
      url: gustoUrl,
      tagline:
        "Clean monthly Payroll Journal CSVs with separated Cash Tips, Paycheck Tips, and Regular/OT hours for Form 8846.",
      cta: "Explore Gusto Payroll",
    });
  }

  if (serviceType === "food_bev" && sevenShiftsUrl) {
    candidates.push({
      id: "7shifts",
      name: "7shifts",
      url: sevenShiftsUrl,
      tagline:
        "Track tipped FOH vs. non-tipped BOH hours cleanly so your monthly $5.15/hr Form 8846 reconciliation is audit-ready.",
      cta: "Explore 7shifts",
    });
  }

  if (serviceType === "beauty" && squareUrl && preset !== "square") {
    candidates.push({
      id: "square",
      name: "Square Payroll",
      url: squareUrl,
      tagline:
        "Unified POS + Payroll for hair salons, barbershops, nail studios, and spas with tip tracking.",
      cta: "Explore Square Payroll",
    });
  }

  if (homebaseUrl) {
    candidates.push({
      id: "homebase",
      name: "Homebase",
      url: homebaseUrl,
      tagline:
        "Timecards, tip pooling, and payroll exports designed for hourly restaurant and beauty teams.",
      cta: "Explore Homebase",
    });
  }

  if (candidates.length === 0) {
    return null;
  }

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-xs no-print">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Recommended Tip-Compliant Payroll &amp; Timecard Partners (Sponsored)
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {candidates.slice(0, 2).map((card) => (
          <a
            key={card.id}
            href={card.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 transition hover:border-slate-300 hover:bg-slate-100"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900">{card.name}</div>
              <p className="mt-0.5 text-xs text-slate-600">{card.tagline}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
              {card.cta}
              <ExternalLink className="h-3 w-3" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
