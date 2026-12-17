import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("oasdi-cap-184500-form-8846-line-4");
export const metadata = buildNextMetadata(route);

export default function OasdiCapGuidePage() {
  return <SeoPageShell route={route} />;
}
