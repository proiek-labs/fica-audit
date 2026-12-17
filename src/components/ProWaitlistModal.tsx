"use client";

import { useState } from "react";
import { X, Check, Copy, Mail, Building2 } from "lucide-react";

interface ProWaitlistModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProWaitlistModal({ open, onClose }: ProWaitlistModalProps) {
  const [firmName, setFirmName] = useState("");
  const [clientCount, setClientCount] = useState("10-25 EINs");
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const inquiryBody = `Hello Proiek LLC Team,

I would like to join the waitlist for the Pro CPA Multi-EIN Web App Access Pass for Form 8846 (IRC § 45B) Workpapers.

Firm / Practice Name: ${firmName || "[Your Firm Name]"}
Estimated Tipped-Industry Clients: ${clientCount}
Primary Payroll Exports Used: [Square / Gusto / ADP / Toast]

Please notify me when the Multi-EIN Web App Access Pass opens.`;

  const mailtoHref = `mailto:support@i4bc.com?subject=${encodeURIComponent(
    "Pro CPA Multi-EIN Web Access Pass"
  )}&body=${encodeURIComponent(inquiryBody)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inquiryBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-waitlist-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 id="pro-waitlist-title" className="text-base font-semibold text-slate-900">
                Pro CPA Multi-EIN Batch Access (Waitlist)
              </h2>
              <p className="text-xs text-slate-500">
                Future Hosted Web App Access Pass — Zero Desktop Software Purchase
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-slate-600">
          <p>
            V1 single-EIN workpapers are <strong>100% free and unlocked</strong>. For CPA firms
            reconciling 10+ restaurant or beauty salon EINs during Q1 tax season, we are opening a{" "}
            <strong>Pro CPA Multi-EIN Web App Access Pass</strong> featuring batch CSV/XLSX
            queues and firm-branded workpaper cover sheets (still 100% client-side in-browser).
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Firm / Practice Name (optional)
              </label>
              <input
                type="text"
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                placeholder="e.g., Summit Tax & Advisory"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Tipped Clients / Season
              </label>
              <select
                value={clientCount}
                onChange={(e) => setClientCount(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                <option value="5-10 EINs">5–10 EINs</option>
                <option value="10-25 EINs">10–25 EINs</option>
                <option value="25-100 EINs">25–100 EINs</option>
                <option value="100+ EINs">100+ EINs</option>
              </select>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            Zero-backend privacy: clicking below opens your email client pre-addressed to{" "}
            <span className="font-mono font-medium text-slate-900">support@i4bc.com</span> or copies
            the template to your clipboard.
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied Template" : "Copy Inquiry Template"}
          </button>
          <a
            href={mailtoHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Mail className="h-4 w-4" />
            Request Web App Access Pass
          </a>
        </div>
      </div>
    </div>
  );
}
