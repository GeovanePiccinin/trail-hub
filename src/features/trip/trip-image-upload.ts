export async function uploadTripImage(
  tripId: string,
  file: File,
): Promise<void> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`/api/trips/${tripId}/images`, {
    method: "POST",
    body,
  });
  if (!response.ok) {
    let message = "Não foi possível enviar a imagem.";
    if (response.headers.get("content-type")?.includes("application/json")) {
      const data: unknown = await response.json();
      if (
        typeof data === "object" &&
        data !== null &&
        "error" in data &&
        typeof data.error === "string"
      ) {
        message = data.error;
      }
    }
    throw new Error(message);
  }
}

export async function uploadTripImages(tripId: string, files: File[]) {
  const failures: { name: string; message: string }[] = [];
  for (const file of files) {
    try {
      await uploadTripImage(tripId, file);
    } catch (error) {
      failures.push({
        name: file.name,
        message:
          error instanceof Error ? error.message : "Falha ao enviar a imagem.",
      });
    }
  }
  return failures;
}
