"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BellIcon } from "lucide-react";
import type { Role } from "@/generated/prisma/enums";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getAttentionCountAction } from "./trip-review.actions";

export function ReviewBell({ role }: { role: Role }) {
  const router = useRouter();
  const count = useQuery({
    queryKey: ["review-count"],
    queryFn: getAttentionCountAction,
    refetchInterval: 60_000,
  });
  const total = count.data ?? 0;
  const admin = role === "ADMIN";
  const notification = admin
    ? {
        text: `${total} passeio(s) aguardando revisão`,
        href: "/reviews",
      }
    : { text: `${total} passeio(s) recusado(s)`, href: "/trips" };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Notificações (${total})`}
        className="relative ml-auto rounded-md p-2 hover:bg-muted"
      >
        <BellIcon className="size-5" />
        {total > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-medium text-white">
            {total}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <p className="px-2 py-1.5 text-sm font-medium">Notificações</p>
        {total > 0 ? (
          <DropdownMenuItem onClick={() => router.push(notification.href)}>
            {notification.text}
          </DropdownMenuItem>
        ) : (
          <p className="text-muted-foreground px-2 py-1.5 text-sm">
            Nenhuma notificação.
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
