"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Calculator, Sparkles } from "lucide-react";
import { ProWaitlistModal } from "./ProWaitlistModal";

export function SiteHeader() {
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  return (
    <>
      <header className="border-b border-slate-200 bg-white no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-slate-900 hover:opacity-90"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-slate-900">
                  Form 8846 Workpaper Engine
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  IRC § 45B FICA Tip Credit • Proiek LLC
                </div>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              <span>100% Client-Side Processing — Your payroll CSV never leaves your browser.</span>
            </div>

            <button
              type="button"
              onClick={() => setWaitlistOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Pro CPA Multi-EIN Batch Access (Waitlist)
            </button>
          </div>
        </div>
      </header>
      <ProWaitlistModal open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
    </>
  );
}
