/**
 * @vitest-environment jsdom
 */
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ItineraryForm } from "./itinerary-form";

afterEach(cleanup);

it("validates and submits structured itinerary content", async () => {
  const submit = vi.fn();
  render(
    <ItineraryForm
      role="ORGANIZER"
      organizers={[]}
      organizersPending={false}
      organizersError={false}
      onRetryOrganizers={vi.fn()}
      pending={false}
      onSubmit={submit}
      onCancel={vi.fn()}
    />,
  );
  fireEvent.change(screen.getByLabelText("Título"), {
    target: { value: "Trilha" },
  });
  const section = screen.getByRole("group", { name: "Etapas do roteiro" });
  fireEvent.click(
    within(section).getByRole("button", { name: "Adicionar item" }),
  );
  fireEvent.change(within(section).getByLabelText("Título"), {
    target: { value: "Manhã" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  expect(await within(section).findByRole("alert")).toBeTruthy();
  expect(submit).not.toHaveBeenCalled();
  fireEvent.change(within(section).getByLabelText("Descrição"), {
    target: { value: "Início da trilha" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() =>
    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({
        itinerarySteps: [{ title: "Manhã", text: "Início da trilha" }],
      }),
    ),
  );
});
