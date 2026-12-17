import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("gusto-salon-fica-tip-credit-2026");
export const metadata = buildNextMetadata(route);

export default function GustoSalonCalculatorPage() {
  return <SeoPageShell route={route} />;
}
