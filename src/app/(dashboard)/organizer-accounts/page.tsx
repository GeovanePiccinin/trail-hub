import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { OrganizerAccountContainer } from "@/features/organizer-account/organizer-account-container";

export default async function OrganizerAccountsPage() {
  const actor = await getAuthenticatedUser();
  if (actor.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Contas de organizadores
      </h1>
      <OrganizerAccountContainer />
    </div>
  );
}
