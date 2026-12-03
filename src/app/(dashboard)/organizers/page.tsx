import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { OrganizerContainer } from "@/features/organizer/organizer-container";

export default async function OrganizersPage() {
  const actor = await getAuthenticatedUser();
  if (actor.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Organizadores</h1>
      <OrganizerContainer />
    </div>
  );
}
