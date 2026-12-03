"use client";

import type { ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function FieldHint({
  hint,
  children,
}: {
  hint?: string;
  children: ReactNode;
}) {
  if (!hint) return <>{children}</>;

  return (
    <Tooltip>
      <TooltipTrigger
        render={<span className="block w-fit cursor-help" />}
        delay={300}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top" align="start">
        {hint}
      </TooltipContent>
    </Tooltip>
  );
}
