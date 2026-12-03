import { GuideContainer } from "@/features/guide/guide-container";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";

export default async function GuidesPage() {
  const actor = await getAuthenticatedUser();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Guias</h1>
      <GuideContainer role={actor.role} />
    </div>
  );
}
