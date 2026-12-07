/**
 * @vitest-environment jsdom
 */
import { afterEach, expect, it, vi } from "vitest";
import { uploadTripImages } from "./trip-image-upload";

afterEach(() => vi.unstubAllGlobals());

it("uploads in order and reports failures without stopping other files", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: true })
    .mockResolvedValueOnce({
      ok: false,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ error: "Imagem inválida." }),
    })
    .mockRejectedValueOnce(new Error("Rede indisponível"));
  vi.stubGlobal("fetch", fetchMock);
  const files = ["capa.jpg", "invalida.png", "outra.webp"].map(
    (name) => new File(["data"], name),
  );

  await expect(uploadTripImages("trip-1", files)).resolves.toEqual([
    { name: "invalida.png", message: "Imagem inválida." },
    { name: "outra.webp", message: "Rede indisponível" },
  ]);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(fetchMock.mock.calls[0][0]).toBe("/api/trips/trip-1/images");
  expect(fetchMock.mock.calls[0][1].body.get("file").name).toBe("capa.jpg");
});
