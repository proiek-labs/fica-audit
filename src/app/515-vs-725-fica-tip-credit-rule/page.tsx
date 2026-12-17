import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("515-vs-725-fica-tip-credit-rule");
export const metadata = buildNextMetadata(route);

export default function MinimumWageRulePage() {
  return <SeoPageShell route={route} />;
}
