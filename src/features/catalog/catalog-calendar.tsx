"use client";

import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import { ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function CatalogCalendar({
  month,
  selected,
  days,
}: {
  month: string;
  selected?: string;
  days: { date: string; count: number }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const counts = new Map(days.map(({ date, count }) => [date, count]));
  const [isExpanded, setIsExpanded] = useState(Boolean(selected));
  const [previousSelected, setPreviousSelected] = useState(selected);

  if (selected !== previousSelected) {
    setPreviousSelected(selected);
    if (selected) setIsExpanded(true);
  }

  function navigate(changes: Record<string, string | undefined>) {
    const params = new URLSearchParams(search.toString());
    params.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}#agenda`, { scroll: false });
  }
  function shiftMonth(amount: number) {
    const [year, value] = month.split("-").map(Number);
    const date = new Date(Date.UTC(year, value - 1 + amount, 1));
    navigate({
      calendarMonth: date.toISOString().slice(0, 7),
      date: undefined,
    });
  }
  return (
    <section
      id="agenda"
      className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6"
      aria-labelledby="agenda-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="agenda-title" className="text-xl font-semibold">
          Agenda de saídas
        </h2>
        <div className="flex items-center gap-3">
          {selected && (
            <button
              type="button"
              className="text-sm underline underline-offset-4"
              onClick={() => navigate({ date: undefined })}
            >
              Limpar data
            </button>
          )}
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium"
            onClick={() => setIsExpanded((expanded) => !expanded)}
            aria-expanded={isExpanded}
            aria-controls="agenda-calendar"
          >
            {isExpanded ? "Recolher" : "Ver agenda"}
            <ChevronDown
              className={`size-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
              aria-hidden
            />
          </button>
        </div>
      </div>
      <div id="agenda-calendar" hidden={!isExpanded}>
        <p className="mt-1 text-sm text-muted-foreground">
          Selecione uma data para ver os passeios com saída nesse dia.
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            className="min-h-11 rounded-lg border px-3 text-sm"
            onClick={() => shiftMonth(-1)}
            aria-label="Mês anterior"
          >
            ‹
          </button>
          <span className="font-semibold capitalize">
            {new Intl.DateTimeFormat("pt-BR", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }).format(new Date(`${month}-01T00:00:00Z`))}
          </span>
          <button
            type="button"
            className="min-h-11 rounded-lg border px-3 text-sm"
            onClick={() => shiftMonth(1)}
            aria-label="Próximo mês"
          >
            ›
          </button>
        </div>
        {isExpanded ? (
          <div className="mx-auto mt-3 w-full max-w-xl min-w-0 [&_.fc-daygrid-day-events]:hidden [&_.fc-daygrid-day-frame]:aspect-square [&_.fc-daygrid-day-frame]:min-h-0">
            <FullCalendar
              key={month}
              plugins={[dayGridPlugin]}
              initialView="dayGridMonth"
              initialDate={`${month}-01`}
              locale={ptBrLocale}
              headerToolbar={false}
              fixedWeekCount={false}
              showNonCurrentDates={false}
              dayMaxEvents
              height="auto"
              dayCellContent={(info) => {
                const date = `${info.date.getFullYear()}-${String(info.date.getMonth() + 1).padStart(2, "0")}-${String(info.date.getDate()).padStart(2, "0")}`;
                const count = counts.get(date) ?? 0;
                return (
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ date, calendarMonth: date.slice(0, 7) })
                    }
                    aria-pressed={selected === date}
                    aria-label={`${date.split("-").reverse().join("/")}: ${count} ${count === 1 ? "passeio" : "passeios"}`}
                    className={`flex aspect-square w-full min-w-0 flex-col items-center justify-center rounded-lg px-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 ${selected === date ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                  >
                    {info.date.getDate()}
                    {count > 0 && (
                      <span className="text-xs font-semibold">{count}</span>
                    )}
                  </button>
                );
              }}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
