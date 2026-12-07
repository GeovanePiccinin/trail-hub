/**
 * @vitest-environment jsdom
 */
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { TripItem } from "./trip.query";
import { TripForm } from "./trip-form";

vi.mock("./trip-images-field", () => ({ TripImagesField: () => null }));

afterEach(cleanup);

const props = {
  role: "ORGANIZER" as const,
  itineraries: [
    {
      id: "itinerary",
      title: "Trilha",
      organizer: { id: "org", name: "Organização" },
    },
  ],
  itinerariesPending: false,
  itinerariesError: false,
  onRetryItineraries: vi.fn(),
  organizers: [],
  suggestions: {
    includedItems: [],
    excludedItems: [],
    paymentConditions: [],
    stops: [],
  },
  guideOptions: [],
  onCreateGuide: vi.fn(),
  pending: false,
  onCancel: vi.fn(),
};

it("combines dates with optional departure and return times", async () => {
  const onSubmit = vi.fn();
  render(<TripForm {...props} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText("Roteiro"), {
    target: { value: "itinerary" },
  });
  fireEvent.change(screen.getByLabelText("Data de início"), {
    target: { value: "2027-01-10" },
  });
  fireEvent.change(screen.getByLabelText("Horário de saída (opcional)"), {
    target: { value: "06:30" },
  });
  fireEvent.change(screen.getByLabelText("Data de início"), {
    target: { value: "2027-01-11" },
  });
  fireEvent.change(screen.getByLabelText("Data final"), {
    target: { value: "2027-01-12" },
  });
  fireEvent.change(screen.getByLabelText("Horário de retorno (opcional)"), {
    target: { value: "18:00" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        startDate: "2027-01-11",
        endDate: "2027-01-12",
        departureAt: "2027-01-11T06:30",
        returnAt: "2027-01-12T18:00",
      }),
      [],
    ),
  );
});

it("preserves existing differing departure dates when not edited", async () => {
  const onSubmit = vi.fn();
  const trip: TripItem = {
    id: "trip",
    slug: "trip",
    itineraryId: "itinerary",
    itinerary: {
      id: "itinerary",
      title: "Trilha",
      organizerId: "org",
      organizer: { id: "org", name: "Organização" },
    },
    startDate: "2027-01-11",
    endDate: "2027-01-12",
    departureAt: "2027-01-10T23:00",
    returnAt: null,
    stops: [],
    guides: [],
    format: null,
    basePrice: null,
    priceDetails: null,
    paymentConditions: [],
    includedItems: [],
    excludedItems: [],
    includedDetails: [],
    excludedDetails: [],
    warnings: null,
    logisticsDetails: null,
    availabilityStatus: "UNKNOWN",
    remainingSpots: null,
    publicationStatus: "DRAFT",
    reviewStatus: "NOT_SUBMITTED",
    rejectionReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  render(<TripForm {...props} trip={trip} onSubmit={onSubmit} />);
  expect(screen.getByText(/Registro anterior: 2027-01-10 23:00/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        startDate: "2027-01-11",
        departureAt: "2027-01-10T23:00",
      }),
      [],
    ),
  );
});

it("selects and removes images before creating the trip", async () => {
  const onSubmit = vi.fn();
  render(<TripForm {...props} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText("Roteiro"), {
    target: { value: "itinerary" },
  });
  const first = new File(["one"], "capa.jpg", { type: "image/jpeg" });
  const second = new File(["two"], "trilha.png", { type: "image/png" });
  fireEvent.change(screen.getByLabelText("Imagens"), {
    target: { files: [first, second] },
  });
  expect(screen.getByText("capa.jpg (capa)")).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Remover imagem capa.jpg" }),
  );
  expect(screen.getByText("trilha.png (capa)")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ itineraryId: "itinerary" }),
      [second],
    ),
  );
});

it("rejects empty images and selections exceeding the limit", () => {
  render(<TripForm {...props} onSubmit={vi.fn()} />);
  const input = screen.getByLabelText("Imagens");
  fireEvent.change(input, { target: { files: [new File([], "empty.png")] } });
  expect(screen.getByRole("alert").textContent).toContain("até 5 MB");
  fireEvent.change(input, {
    target: {
      files: Array.from({ length: 11 }, (_, i) => new File(["x"], `${i}.png`)),
    },
  });
  expect(screen.getByRole("alert").textContent).toContain("máximo 10");
});
