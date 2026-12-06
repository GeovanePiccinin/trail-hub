import { Sidebar } from "@/components/layout/sidebar";
import { ReviewBell } from "@/features/trip/review-bell";
import * as siteAppearance from "@/features/site-appearance/site-appearance.service";
import { paletteStyle } from "@/features/site-appearance/site-appearance.palette";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const [user, palette] = await Promise.all([
    getAuthenticatedUser(),
    siteAppearance.getActivePalette(),
  ]);

  return (
    <div
      data-site-theme-root
      data-site-palette={palette.tokens ? "active" : undefined}
      style={palette.tokens ? paletteStyle(palette.tokens) : undefined}
      className="flex min-h-screen bg-background text-foreground"
    >
      <Sidebar role={user.role} />

      <div className="pl-64 transition-[padding] duration-200 [aside.w-16+&]:pl-16 flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center border-b px-6">
          <div>
            <p className="text-sm font-medium">{user.name}</p>

            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
          <ReviewBell role={user.role} />
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
