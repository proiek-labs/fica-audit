import { buildNextMetadata, getSeoRoute } from "@/lib/seoRoutes";
import { SeoPageShell } from "@/components/SeoPageShell";

const route = getSeoRoute("");
export const metadata = buildNextMetadata(route);

export default function HomePage() {
  return <SeoPageShell route={route} />;
}
