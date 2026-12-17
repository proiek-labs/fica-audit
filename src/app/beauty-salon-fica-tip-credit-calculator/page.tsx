import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("beauty-salon-fica-tip-credit-calculator");
export const metadata = buildNextMetadata(route);

export default function BeautySalonCalculatorPage() {
  return <SeoPageShell route={route} />;
}
