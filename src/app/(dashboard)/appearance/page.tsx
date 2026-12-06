import { notFound } from "next/navigation";
import { SiteAppearanceContainer } from "@/features/site-appearance/site-appearance-container";
import * as siteAppearance from "@/features/site-appearance/site-appearance.service";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";

export default async function AppearancePage() {
  const user = await getAuthenticatedUser();
  if (user.role !== "ADMIN") notFound();

  const [activePalette, customPalettes] = await Promise.all([
    siteAppearance.getActivePalette(),
    siteAppearance.listCustomPalettes(),
  ]);
  return (
    <SiteAppearanceContainer
      activePalette={activePalette}
      customPalettes={customPalettes}
    />
  );
}
