/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CatalogCalendar } from "./catalog-calendar";

vi.mock("@fullcalendar/react", () => ({
  default: () => <div>Calendário</div>,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

it("opens for a selected date but allows manual collapse", () => {
  const props = { month: "2026-12", days: [] };
  const { rerender } = render(<CatalogCalendar {...props} />);
  expect(screen.getByRole("button", { name: "Ver agenda" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  rerender(<CatalogCalendar {...props} selected="2026-12-10" />);
  fireEvent.click(screen.getByRole("button", { name: "Recolher" }));
  rerender(<CatalogCalendar {...props} selected="2026-12-10" />);
  expect(screen.getByRole("button", { name: "Ver agenda" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  rerender(<CatalogCalendar {...props} selected="2026-12-11" />);
  expect(screen.getByRole("button", { name: "Recolher" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  rerender(<CatalogCalendar {...props} />);
  expect(screen.getByRole("button", { name: "Recolher" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});
