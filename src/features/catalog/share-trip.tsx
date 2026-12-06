"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

export function ShareTrip() {
  const [message, setMessage] = useState("");

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: document.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setMessage("Link copiado.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage(
        "Não foi possível compartilhar. Copie o endereço do navegador.",
      );
    }
  }
  return (
    <div>
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Share2 className="size-4" aria-hidden /> Compartilhar
      </button>
      <p role="status" className="mt-1 text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
