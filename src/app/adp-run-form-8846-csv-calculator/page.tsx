import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("adp-run-form-8846-csv-calculator");
export const metadata = buildNextMetadata(route);

export default function AdpRunCalculatorPage() {
  return <SeoPageShell route={route} />;
}
