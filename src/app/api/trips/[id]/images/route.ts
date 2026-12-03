import { NextResponse } from "next/server";
import {
  AuthenticationError,
  AuthorizationError,
  findAuthenticatedActor,
} from "@/lib/auth/get-authenticated-user";
import { DomainError } from "@/lib/errors/domain-error";
import { MAX_IMAGE_BYTES } from "@/lib/storage/image-type";
import * as service from "@/features/trip/trip-image.service";

export const runtime = "nodejs";

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
  }
  try {
    const actor = await findAuthenticatedActor();
    if (!actor) throw new AuthenticationError();

    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > MAX_IMAGE_BYTES + 64 * 1024) {
      throw new DomainError("A imagem deve ter até 5 MB.");
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new DomainError("Envie uma imagem.");
    const alt = form.get("alt");
    const text = typeof alt === "string" ? alt.trim().slice(0, 160) : "";

    const { id } = await params;
    const image = await service.upload(
      actor,
      id,
      Buffer.from(await file.arrayBuffer()),
      text || null,
    );
    return NextResponse.json(image, { status: 201 });
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("trip-image.upload failed", error);
    return NextResponse.json(
      { error: "Não foi possível enviar a imagem." },
      { status: 500 },
    );
  }
}
