"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  AvailabilityStatus,
  PublicationStatus,
  ReviewStatus,
  Role,
} from "@/generated/prisma/enums";
import { Textarea } from "@/components/ui/textarea";
import { CrudFormDialog } from "@/components/crud/crud-form-dialog";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { createAppColumnHelper } from "@/components/data-table/table";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import { useListControls } from "@/hooks/use-list-controls";
import { getItineraryOrganizerOptions } from "@/features/itinerary/itinerary.actions";
import {
  createGuideAction,
  getGuideOptions,
} from "@/features/guide/guide.actions";
import type { ItineraryOrganizerOption } from "@/features/itinerary/itinerary.query";
import {
  createTripAction,
  getTripItineraryOptions,
  getTripSuggestions,
  getTrips,
  updateTripAction,
} from "./trip.actions";
import type { TripItem, TripListQuery } from "./trip.query";
import { DEFAULT_REJECTION_REASON } from "./trip.query";
import {
  approveTripAction,
  publishTripAction,
  rejectTripAction,
  submitTripAction,
  unpublishTripAction,
} from "./trip-review.actions";
import { TripForm, type TripSubmission } from "./trip-form";
import { uploadTripImages } from "./trip-image-upload";
import { stopTypeLabels } from "./trip-stops-field";

type SortField = TripListQuery["sortBy"];

const availabilityLabels: Record<AvailabilityStatus, string> = {
  UNKNOWN: "Desconhecida",
  AVAILABLE: "Disponível",
  LAST_SPOTS: "Últimas vagas",
  SOLD_OUT: "Esgotado",
};

const publicationLabels: Record<PublicationStatus, string> = {
  DRAFT: "Rascunho",
  PUBLISHED: "Publicado",
  UNPUBLISHED: "Despublicado",
};

const formatLabels = { DAY_TRIP: "Bate-volta", MULTI_DAY: "Vários dias" };

const reviewLabels: Record<ReviewStatus, string> = {
  NOT_SUBMITTED: "Não enviado",
  PENDING: "Aguardando revisão",
  APPROVED: "Aprovado",
  REJECTED: "Recusado",
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function formatPrice(value: number | null): string {
  return value === null
    ? "—"
    : value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function TripContainer({
  role,
  reviewOnly = false,
}: {
  role: Role;
  reviewOnly?: boolean;
}) {
  const queryClient = useQueryClient();
  const controls = useListControls<SortField>({ initialPageSize: 10 });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TripItem>();
  const [viewing, setViewing] = useState<TripItem>();
  const [duplicating, setDuplicating] = useState<TripItem>();
  const [rejecting, setRejecting] = useState<TripItem>();
  const [reason, setReason] = useState("");
  const sort = controls.sorting[0];
  const sortBy: SortField =
    sort?.id === "createdAt" || sort?.id === "updatedAt"
      ? sort.id
      : "startDate";
  const query: TripListQuery = {
    search: controls.debouncedSearch,
    page: controls.pagination.pageIndex + 1,
    pageSize: controls.pagination.pageSize,
    sortBy,
    sortDirection: sort ? (sort.desc ? "desc" : "asc") : "desc",
    ...(reviewOnly ? { reviewStatus: "PENDING" as const } : {}),
  };
  const trips = useQuery({
    queryKey: ["trips", query],
    queryFn: () => getTrips(query),
    placeholderData: (previous) => previous,
  });
  const itineraries = useQuery({
    queryKey: ["trip-itinerary-options"],
    queryFn: getTripItineraryOptions,
    enabled: formOpen && !editing,
    staleTime: 0,
  });
  const suggestions = useQuery({
    queryKey: ["trip-suggestions"],
    queryFn: getTripSuggestions,
    enabled: formOpen,
    staleTime: 0,
  });
  const guideOptions = useQuery({
    queryKey: ["guide-options"],
    queryFn: getGuideOptions,
    enabled: formOpen,
    staleTime: 0,
  });
  const organizers = useQuery<ItineraryOrganizerOption[]>({
    queryKey: ["itinerary-organizer-options"],
    queryFn: getItineraryOrganizerOptions,
    enabled: role === "ADMIN" && formOpen && !editing,
  });
  const onError = (error: unknown) =>
    toast.error(
      error instanceof Error
        ? error.message
        : "Não foi possível concluir a operação.",
    );
  const save = useMutation({
    mutationFn: async ({
      data,
      images,
    }: {
      data: TripSubmission;
      images: File[];
    }) => {
      if (editing) {
        await updateTripAction({ id: editing.id, ...data });
        return [];
      }
      const tripId = await createTripAction(data);
      return uploadTripImages(tripId, images);
    },
    onSuccess: async (failures) => {
      if (failures.length) {
        toast.warning(
          "Passeio cadastrado, mas algumas imagens não foram enviadas.",
          {
            description: `${failures.map(({ name, message }) => `${name}: ${message}`).join("; ")}. Confira as imagens em Editar antes de tentar novamente.`,
            duration: Infinity,
          },
        );
      } else {
        toast.success(editing ? "Passeio atualizado." : "Passeio cadastrado.");
      }
      setFormOpen(false);
      setEditing(undefined);
      setDuplicating(undefined);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["trips"] }),
        queryClient.invalidateQueries({ queryKey: ["review-count"] }),
        queryClient.invalidateQueries({ queryKey: ["itineraries"] }),
        queryClient.invalidateQueries({ queryKey: ["trip-itinerary-options"] }),
      ]);
    },
    onError,
  });
  const review = useMutation({
    mutationFn: (run: () => Promise<unknown>) => run(),
    onSuccess: async () => {
      toast.success("Passeio atualizado.");
      setRejecting(undefined);
      setReason("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["trips"] }),
        queryClient.invalidateQueries({ queryKey: ["review-count"] }),
      ]);
    },
    onError,
  });
  const helper = createAppColumnHelper<TripItem>();
  const columns = helper.columns([
    helper.display({
      id: "itinerary",
      header: "Roteiro",
      cell: ({ row }) => row.original.itinerary.title,
    }),
    helper.display({
      id: "organizer",
      header: "Organização",
      cell: ({ row }) => row.original.itinerary.organizer.name,
    }),
    helper.accessor("startDate", {
      header: "Início",
      enableSorting: true,
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    helper.accessor("basePrice", {
      header: "Preço base",
      cell: ({ getValue }) => formatPrice(getValue()),
    }),
    helper.display({
      id: "status",
      header: "Situação",
      cell: ({ row }) => (
        <div>
          <p>{publicationLabels[row.original.publicationStatus]}</p>
          <p className="text-muted-foreground text-xs">
            {reviewLabels[row.original.reviewStatus]}
          </p>
          {row.original.reviewStatus === "REJECTED" &&
            row.original.rejectionReason && (
              <p className="text-destructive max-w-56 text-xs">
                {row.original.rejectionReason}
              </p>
            )}
        </div>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Ações",
      cell: ({ row }) => {
        const trip = row.original;
        const admin = role === "ADMIN";
        const canSubmit =
          trip.reviewStatus === "NOT_SUBMITTED" ||
          trip.reviewStatus === "REJECTED";
        const run = (fn: () => Promise<unknown>) => review.mutate(fn);
        return (
          <div className="flex flex-wrap justify-end gap-1">
            {canSubmit && (
              <Button
                type="button"
                variant="outline"
                disabled={review.isPending}
                onClick={() => run(() => submitTripAction({ id: trip.id }))}
              >
                Enviar para revisão
              </Button>
            )}
            {admin && trip.reviewStatus === "PENDING" && (
              <>
                <Button
                  type="button"
                  disabled={review.isPending}
                  onClick={() => run(() => approveTripAction({ id: trip.id }))}
                >
                  Aprovar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={review.isPending}
                  onClick={() => setRejecting(trip)}
                >
                  Recusar
                </Button>
              </>
            )}
            {admin && trip.publicationStatus !== "PUBLISHED" && (
              <Button
                type="button"
                variant="outline"
                disabled={review.isPending}
                onClick={() => run(() => publishTripAction({ id: trip.id }))}
              >
                Publicar
              </Button>
            )}
            {admin && trip.publicationStatus === "PUBLISHED" && (
              <Button
                type="button"
                variant="outline"
                disabled={review.isPending}
                onClick={() => run(() => unpublishTripAction({ id: trip.id }))}
              >
                Despublicar
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={() => setViewing(trip)}
            >
              Visualizar
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditing(undefined);
                setDuplicating(trip);
                setFormOpen(true);
              }}
            >
              Duplicar
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditing(trip);
                setFormOpen(true);
              }}
            >
              Editar
            </Button>
          </div>
        );
      },
    }),
  ]);

  return (
    <>
      <div className="space-y-4">
        {!reviewOnly && (
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => {
                setEditing(undefined);
                setDuplicating(undefined);
                setFormOpen(true);
              }}
            >
              Novo passeio
            </Button>
          </div>
        )}
        <SearchInput
          value={controls.search}
          onChange={controls.setSearch}
          placeholder="Pesquisar por roteiro..."
        />
        {trips.isPending && !trips.data ? (
          <DataTableSkeleton columns={6} rows={10} />
        ) : trips.isError && !trips.data ? (
          <ErrorState
            title="Não foi possível carregar os passeios."
            description="Tente novamente."
            action={
              <Button
                type="button"
                onClick={() => {
                  void trips.refetch();
                }}
              >
                Tentar novamente
              </Button>
            }
          />
        ) : trips.data && trips.data.items.length === 0 ? (
          <EmptyState
            title="Nenhum passeio encontrado"
            description={
              reviewOnly
                ? "Nenhum passeio aguardando revisão."
                : "Cadastre um passeio ou ajuste a pesquisa."
            }
          />
        ) : trips.data ? (
          <DataTable
            columns={columns}
            data={trips.data.items}
            sorting={controls.sorting}
            onSortingChange={controls.setSorting}
            pagination={controls.pagination}
            onPaginationChange={controls.setPagination}
            rowCount={trips.data.total}
          />
        ) : null}
        {trips.isError && trips.data && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível atualizar a lista.
          </p>
        )}
      </div>

      <CrudFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open && save.isPending) return;
          setFormOpen(open);
          if (!open) {
            setEditing(undefined);
            setDuplicating(undefined);
          }
        }}
        title={
          editing
            ? "Editar passeio"
            : duplicating
              ? "Duplicar passeio"
              : "Novo passeio"
        }
        description={
          duplicating
            ? "Dados copiados do passeio original, sem datas. Informe as novas datas. O passeio é salvo como rascunho."
            : "Informe os dados conhecidos. O passeio é salvo como rascunho."
        }
      >
        {formOpen && (
          <TripForm
            key={editing?.id ?? (duplicating ? `dup-${duplicating.id}` : "new")}
            role={role}
            trip={editing}
            template={duplicating}
            itineraries={itineraries.data ?? []}
            itinerariesPending={!editing && itineraries.isPending}
            itinerariesError={!editing && itineraries.isError}
            onRetryItineraries={() => void itineraries.refetch()}
            organizers={organizers.data ?? []}
            suggestions={
              suggestions.data ?? {
                includedItems: [],
                excludedItems: [],
                paymentConditions: [],
                stops: [],
              }
            }
            guideOptions={guideOptions.data ?? []}
            onCreateGuide={async (guide) => {
              const id = await createGuideAction(guide);
              await guideOptions.refetch();
              return id;
            }}
            pending={save.isPending}
            onSubmit={(data, images) => save.mutate({ data, images })}
            onCancel={() => {
              setFormOpen(false);
              setEditing(undefined);
              setDuplicating(undefined);
            }}
          />
        )}
      </CrudFormDialog>

      <CrudFormDialog
        open={rejecting !== undefined}
        onOpenChange={(open) => {
          if (!open && !review.isPending) {
            setRejecting(undefined);
            setReason("");
          }
        }}
        title="Recusar passeio"
        description="O organizador verá este motivo e poderá corrigir e reenviar."
      >
        <div className="space-y-4">
          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            placeholder={DEFAULT_REJECTION_REASON}
            aria-label="Motivo da recusa"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={review.isPending}
              onClick={() => {
                setRejecting(undefined);
                setReason("");
              }}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={review.isPending}
              onClick={() => {
                if (rejecting) {
                  review.mutate(() =>
                    rejectTripAction({ id: rejecting.id, reason }),
                  );
                }
              }}
            >
              Recusar
            </Button>
          </div>
        </div>
      </CrudFormDialog>

      <CrudFormDialog
        open={viewing !== undefined}
        onOpenChange={(open) => {
          if (!open) setViewing(undefined);
        }}
        title="Dados do passeio"
      >
        {viewing && (
          <dl className="space-y-2 text-sm">
            {[
              ["Roteiro", viewing.itinerary.title],
              ["Organização", viewing.itinerary.organizer.name],
              ["Situação", publicationLabels[viewing.publicationStatus]],
              ["Revisão", reviewLabels[viewing.reviewStatus]],
              ["Motivo da recusa", viewing.rejectionReason ?? "—"],
              ["Início", formatDate(viewing.startDate)],
              ["Fim", formatDate(viewing.endDate)],
              ["Saída", viewing.departureAt?.replace("T", " ") ?? "—"],
              ["Retorno", viewing.returnAt?.replace("T", " ") ?? "—"],
              [
                "Guias responsáveis",
                viewing.guides.map((guide) => guide.name).join(", ") || "—",
              ],
              [
                "Embarque, desembarque e paradas",
                viewing.stops
                  .map(
                    (stop) =>
                      `${stopTypeLabels[stop.type]}: ${stop.name}${stop.time ? ` às ${stop.time}` : ""}${stop.notes ? ` (${stop.notes})` : ""}`,
                  )
                  .join("\n") || "—",
              ],
              ["Formato", viewing.format ? formatLabels[viewing.format] : "—"],
              ["Preço base", formatPrice(viewing.basePrice)],
              ["Detalhes de preço", viewing.priceDetails ?? "—"],
              [
                "Condições de pagamento",
                viewing.paymentConditions.join(", ") || "—",
              ],
              ["Itens inclusos", viewing.includedItems.join(", ") || "—"],
              ["Itens não inclusos", viewing.excludedItems.join(", ") || "—"],
              ["Logística", viewing.logisticsDetails ?? "—"],
              [
                "Disponibilidade",
                availabilityLabels[viewing.availabilityStatus],
              ],
              [
                "Vagas restantes",
                viewing.remainingSpots === null
                  ? "—"
                  : String(viewing.remainingSpots),
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-medium">{label}</dt>
                <dd className="whitespace-pre-line">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </CrudFormDialog>
    </>
  );
}
