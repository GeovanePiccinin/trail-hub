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
  create: vi.fn(),
  deactivate: vi.fn(),
}));
vi.mock("./organizer.actions", () => ({
  getOrganizers: mocks.list,
  createOrganizerAction: mocks.create,
  updateOrganizerAction: vi.fn(),
  activateOrganizerAction: vi.fn(),
  deactivateOrganizerAction: mocks.deactivate,
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { OrganizerContainer } from "./organizer-container";

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <OrganizerContainer />
    </QueryClientProvider>,
  );
}

describe("organizer interface", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("shows loading and empty states and submits a new organizer", async () => {
    let resolveList: (value: object) => void = () => undefined;
    mocks.list.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveList = resolve;
      }),
    );
    mocks.list.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pageSize: 10,
      pageCount: 0,
    });
    mocks.create.mockResolvedValue("synthetic-id");
    renderPage();
    expect(screen.getAllByRole("row")).toHaveLength(10);
    resolveList({ items: [], total: 0, page: 1, pageSize: 10, pageCount: 0 });
    expect(
      await screen.findByText("Nenhum organizador encontrado"),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Novo organizador" }));
    fireEvent.change(screen.getByLabelText("Nome comercial"), {
      target: { value: "Grupo Teste" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Grupo Teste" }),
      ),
    );
  });

  it("shows a recoverable list error", async () => {
    mocks.list.mockRejectedValue(new Error("synthetic failure"));
    renderPage();
    expect(
      await screen.findByText("Não foi possível carregar os organizadores."),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeTruthy();
  });

  it("filters and confirms deactivation", async () => {
    mocks.list.mockResolvedValue({
      items: [
        {
          id: "org-1",
          name: "Grupo Teste",
          slug: "grupo-teste",
          isActive: true,
          description: null,
          whatsapp: null,
          instagramUrl: null,
          websiteUrl: "https://example.test",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      total: 1,
      page: 1,
      pageSize: 10,
      pageCount: 1,
    });
    mocks.deactivate.mockResolvedValue(undefined);
    renderPage();
    expect(await screen.findByText("Grupo Teste")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Situação"), {
      target: { value: "active" },
    });
    await waitFor(() =>
      expect(mocks.list).toHaveBeenCalledWith(
        expect.objectContaining({ status: "active" }),
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Inativar" }));
    expect(await screen.findByText("Inativar organizador?")).toBeTruthy();
    const buttons = screen.getAllByRole("button", { name: "Inativar" });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() =>
      expect(mocks.deactivate).toHaveBeenCalledWith({ id: "org-1" }),
    );
  });
});
