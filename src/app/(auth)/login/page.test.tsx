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
import LoginPage from "./page";

const mocks = vi.hoisted(() => ({ signIn: vi.fn(), replace: vi.fn() }));
vi.mock("next-auth/react", () => ({ signIn: mocks.signIn }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

async function submitLogin() {
  render(<LoginPage />);
  fireEvent.change(screen.getByLabelText("E-mail"), {
    target: { value: "test@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Senha"), {
    target: { value: "senha" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

it("shows an error when Auth.js rejects credentials despite HTTP 200", async () => {
  mocks.signIn.mockResolvedValue({
    ok: true,
    error: "CredentialsSignin",
    status: 200,
  });
  await submitLogin();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "E-mail ou senha inválidos.",
  );
  expect(mocks.replace).not.toHaveBeenCalled();
});

it("redirects after successful authentication", async () => {
  mocks.signIn.mockResolvedValue({ ok: true, error: undefined, status: 200 });
  await submitLogin();
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/dashboard"));
});
