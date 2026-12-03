/**
 * @vitest-environment jsdom
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  organizers: vi.fn(),
  create: vi.fn(),
  issue: vi.fn(),
}));
vi.mock("./organizer-account.actions", () => ({
  getAccounts: mocks.list,
  createAccountAction: mocks.create,
  issueAccountLinkAction: mocks.issue,
  updateAccountAction: vi.fn(),
  setAccountActiveAction: vi.fn(),
}));
vi.mock("@/features/organizer/organizer.actions", () => ({
  getOrganizers: mocks.organizers,
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
import { OrganizerAccountContainer } from "./organizer-account-container";

describe("organizer account interface", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });
  it("creates an account and offers an explicitly confirmed one-time link", async () => {
    mocks.list.mockResolvedValue({
      items: [
        {
          id: "user",
          name: "Pessoa",
          email: "person@example.test",
          isActive: true,
          organizer: { id: "org", name: "Grupo" },
          createdAt: new Date(),
        },
      ],
      total: 1,
      page: 1,
      pageSize: 10,
      pageCount: 1,
    });
    mocks.organizers.mockResolvedValue({
      items: [{ id: "org", name: "Grupo", isActive: false }],
      total: 1,
      page: 1,
      pageSize: 20,
      pageCount: 1,
    });
    mocks.create.mockResolvedValue("user");
    mocks.issue.mockResolvedValue(
      "https://example.test/set-password#token=synthetic",
    );
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <OrganizerAccountContainer />
      </QueryClientProvider>,
    );
    await screen.findByText("Pessoa");
    fireEvent.click(screen.getByRole("button", { name: "Nova conta" }));
    fireEvent.change(screen.getByLabelText("Nome"), {
      target: { value: "Nova pessoa" },
    });
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "new@example.test" },
    });
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "Grupo (inativa)" }),
      ).toBeTruthy(),
    );
    fireEvent.change(screen.getByLabelText("Organização"), {
      target: { value: "org" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(mocks.create).toHaveBeenCalledWith({
        name: "Nova pessoa",
        email: "new@example.test",
        organizerId: "org",
      }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Salvar" })).toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Gerar link" }));
    expect(await screen.findByText("Gerar link de acesso?")).toBeTruthy();
    const buttons = screen.getAllByRole("button", { name: "Gerar link" });
    fireEvent.click(buttons[buttons.length - 1]);
    expect(
      await screen.findByDisplayValue(
        "https://example.test/set-password#token=synthetic",
      ),
    ).toBeTruthy();
  });
});
