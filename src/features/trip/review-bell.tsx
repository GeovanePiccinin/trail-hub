"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BellIcon } from "lucide-react";
import type { Role } from "@/generated/prisma/enums";
import { getAttentionCountAction } from "./trip-review.actions";

export function ReviewBell({ role }: { role: Role }) {
  const count = useQuery({
    queryKey: ["review-count"],
    queryFn: getAttentionCountAction,
    refetchInterval: 60_000,
  });
  const total = count.data ?? 0;
  const admin = role === "ADMIN";
  const label = admin
    ? `${total} passeio(s) para aprovar`
    : `${total} passeio(s) recusado(s)`;

  return (
    <Link
      href={admin ? "/reviews" : "/trips"}
      aria-label={label}
      title={label}
      className="relative ml-auto rounded-md p-2 hover:bg-muted"
    >
      <BellIcon className="size-5" />
      {total > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-medium text-white">
          {total}
        </span>
      )}
    </Link>
  );
}
