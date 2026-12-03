import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { TripContainer } from "@/features/trip/trip-container";

export default async function ReviewsPage() {
  const actor = await getAuthenticatedUser();
  if (actor.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Passeios para revisar
      </h1>
      <TripContainer role={actor.role} reviewOnly />
    </div>
  );
}
