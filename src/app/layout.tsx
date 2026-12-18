import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://fica.i4bc.com"),
  title: {
    default: "IRS Form 8846 (IRC § 45B) FICA Tip Credit Workpaper Engine | Proiek LLC",
    template: "%s | Form 8846 Workpaper Engine",
  },
  description:
    "100% client-side IRS Form 8846 FICA Tip Credit calculator and structured 4-tab arithmetic reconciliation workbook (.xlsx) for CPA review for Restaurants ($5.15/hr) and Beauty Salons ($7.25/hr).",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
