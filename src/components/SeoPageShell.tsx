import Link from "next/link";
import { SEO_ROUTES, type SeoRouteConfig } from "@/lib/seoRoutes";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WorkpaperEngine } from "./WorkpaperEngine";

interface SeoPageShellProps {
  route: SeoRouteConfig;
}

export function SeoPageShell({ route }: SeoPageShellProps) {
  const canonicalUrl = `https://fica.i4bc.com${route.path}`;

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: route.h1,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web Browser",
    url: canonicalUrl,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: "Proiek LLC",
      email: "support@i4bc.com",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: route.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="mb-6 max-w-4xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {route.h1}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{route.subtitle}</p>
        </div>

        {/* Interactive Workpaper Engine */}
        <WorkpaperEngine
          initialPreset={route.initialPreset}
          initialServiceType={route.initialServiceType}
          initialTaxYear={route.initialTaxYear}
        />

        {/* CPA Technical Reference Content */}
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3 no-print">
          <div className="space-y-6 lg:col-span-2">
            {route.sections.map((sec) => (
              <article
                key={sec.heading}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <h2 className="text-base font-bold text-slate-900">{sec.heading}</h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                  {sec.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </article>
            ))}

            {/* FAQs */}
            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
              <dl className="mt-4 divide-y divide-slate-100">
                {route.faqs.map((faq) => (
                  <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                    <dt className="text-sm font-semibold text-slate-900">{faq.question}</dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          </div>

          {/* Cross-links Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Related Form 8846 Tools &amp; Guides
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {SEO_ROUTES.map((r) => {
                  const isCurrent = r.path === route.path;
                  return (
                    <li key={r.path}>
                      <Link
                        href={r.path}
                        className={`block rounded-md px-2.5 py-1.5 transition ${
                          isCurrent
                            ? "bg-slate-900 font-semibold text-white"
                            : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        {r.shortNavTitle}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
