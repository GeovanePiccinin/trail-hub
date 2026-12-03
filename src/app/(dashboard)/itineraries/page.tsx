import { ItineraryContainer } from "@/features/itinerary/itinerary-container";
import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";

export default async function ItinerariesPage() {
  const actor = await getAuthenticatedUser();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Roteiros</h1>
      <ItineraryContainer role={actor.role} />
    </div>
  );
}
