import Link from "next/link";
import { SEO_ROUTES } from "@/lib/seoRoutes";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white no-print">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              IRS Form 8846 Workpaper Guides
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              {SEO_ROUTES.slice(0, 4).map((r) => (
                <li key={r.path}>
                  <Link href={r.path} className="hover:text-slate-900 hover:underline">
                    {r.shortNavTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Technical CPA References
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              {SEO_ROUTES.slice(4).map((r) => (
                <li key={r.path}>
                  <Link href={r.path} className="hover:text-slate-900 hover:underline">
                    {r.shortNavTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Proiek LLC • Zero-Backend Architecture
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              100% static client-side computation. No payroll files, employee PII, or tax records
              are transmitted to or stored on any server.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
              <a
                href="https://i4bc.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 hover:underline"
              >
                i4bc.com Hub
              </a>
              <a
                href="https://i4bc.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 hover:underline"
              >
                Privacy Policy
              </a>
              <a
                href="https://i4bc.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 hover:underline"
              >
                Terms of Service
              </a>
              <a
                href="mailto:support@i4bc.com"
                className="hover:text-slate-900 hover:underline"
              >
                support@i4bc.com
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-[11px] leading-relaxed text-slate-500">
          <strong>Statutory &amp; Anti-PTIN Disclaimer (26 CFR § 301.7701-15(f)(1)(viii) &amp; Rev. Rul. 85-189):</strong>{" "}
          This tool is an arithmetic reconciliation workpaper generator only. It does not provide
          tax, legal, or accounting advice, does not e-file or generate a signed IRS return, and
          Proiek LLC is not a paid tax return preparer (no PTIN). All statutory parameters
          ($5.15/hr, $7.25/hr, OASDI wage base caps, and FICA rates) are user-editable. Consult a
          qualified CPA or tax professional before filing IRS Form 8846, Form 3800, or amended
          returns.
          <br />
          <span className="mt-1 inline-block">
            Square, Gusto, ADP, Toast, Microsoft Excel, and IRS are trademarks or names of their respective owners/agencies; I4BC FICA Audit is an independent tool operated by Proiek LLC and is not affiliated with, endorsed by, or sponsored by any of these entities.
          </span>
        </div>
      </div>
    </footer>
  );
}
