import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("square-payroll-form-8846-workpaper");
export const metadata = buildNextMetadata(route);

export default function SquarePayrollWorkpaperPage() {
  return <SeoPageShell route={route} />;
}
