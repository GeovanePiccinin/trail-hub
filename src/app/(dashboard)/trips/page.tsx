import { TripContainer } from "@/features/trip/trip-container";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";

export default async function TripsPage() {
  const actor = await getAuthenticatedUser();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Passeios</h1>
      <TripContainer role={actor.role} />
    </div>
  );
}
