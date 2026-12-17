import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("section-45b-c-wage-deduction-adjustment");
export const metadata = buildNextMetadata(route);

export default function Section45BcAdjustmentPage() {
  return <SeoPageShell route={route} />;
}
