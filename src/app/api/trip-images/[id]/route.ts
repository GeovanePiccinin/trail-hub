import { NextResponse } from "next/server";
import { findAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import * as service from "@/features/trip/trip-image.service";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await findAuthenticatedActor();
  if (!actor) return new NextResponse(null, { status: 401 });

  try {
    const { id } = await params;
    const image = await service.file(actor, id);
    if (!image) return new NextResponse(null, { status: 404 });
    return new NextResponse(new Uint8Array(image.data), {
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 403 });
  }
}
