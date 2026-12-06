"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Difficulty, Role } from "@/generated/prisma/enums";
import { CrudFormDialog } from "@/components/crud/crud-form-dialog";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { createAppColumnHelper } from "@/components/data-table/table";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import { useListControls } from "@/hooks/use-list-controls";
import {
  createItineraryAction,
  getItineraries,
  getItineraryOrganizerOptions,
  updateItineraryAction,
} from "./itinerary.actions";
import type {
  ItineraryItem,
  ItineraryListQuery,
  ItineraryOrganizerOption,
} from "./itinerary.query";
import type { AdminItineraryData, ItineraryData } from "./itinerary.schema";
import { ItineraryForm } from "./itinerary-form";

type SortField = ItineraryListQuery["sortBy"];

const difficultyLabels: Record<Difficulty, string> = {
  UNCLASSIFIED: "Não classificada",
  EASY: "Fácil",
  MODERATE: "Moderada",
  HARD: "Difícil",
};

function updateFields(data: ItineraryData | AdminItineraryData): ItineraryData {
  return {
    title: data.title,
    description: data.description,
    descriptionBlocks: data.descriptionBlocks,
    itinerarySteps: data.itinerarySteps,
    packingChecklist: data.packingChecklist,
    mainDestination: data.mainDestination,
    additionalDestinations: data.additionalDestinations,
    attractions: data.attractions,
    activityType: data.activityType,
    difficulty: data.difficulty,
    difficultyOriginal: data.difficultyOriginal,
    distanceKm: data.distanceKm,
    elevationGainM: data.elevationGainM,
  };
}

export function ItineraryContainer({ role }: { role: Role }) {
  const queryClient = useQueryClient();
  const controls = useListControls<SortField>({ initialPageSize: 10 });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ItineraryItem>();
  const [viewing, setViewing] = useState<ItineraryItem>();
  const sort = controls.sorting[0];
  const sortBy: SortField =
    sort?.id === "title" ||
    sort?.id === "difficulty" ||
    sort?.id === "createdAt"
      ? sort.id
      : "updatedAt";
  const query: ItineraryListQuery = {
    search: controls.debouncedSearch,
    page: controls.pagination.pageIndex + 1,
    pageSize: controls.pagination.pageSize,
    sortBy,
    sortDirection: sort?.desc ? "desc" : "asc",
  };
  const itineraries = useQuery({
    queryKey: ["itineraries", query],
    queryFn: () => getItineraries(query),
    placeholderData: (previous) => previous,
  });
  const organizers = useQuery<ItineraryOrganizerOption[]>({
    queryKey: ["itinerary-organizer-options"],
    queryFn: getItineraryOrganizerOptions,
    enabled: role === "ADMIN",
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["itineraries"] });
  const onError = (error: unknown) =>
    toast.error(
      error instanceof Error
        ? error.message
        : "Não foi possível concluir a operação.",
    );
  const save = useMutation({
    mutationFn: async (data: ItineraryData | AdminItineraryData) => {
      if (editing) {
        await updateItineraryAction({
          id: editing.id,
          ...updateFields(data),
        });
      } else {
        await createItineraryAction(data);
      }
    },
    onSuccess: async () => {
      toast.success(editing ? "Roteiro atualizado." : "Roteiro cadastrado.");
      setFormOpen(false);
      setEditing(undefined);
      await refresh();
    },
    onError,
  });
  const helper = createAppColumnHelper<ItineraryItem>();
  const columns = helper.columns([
    helper.accessor("title", { header: "Título", enableSorting: true }),
    helper.accessor("mainDestination", {
      header: "Destino principal",
      cell: ({ getValue }) => getValue() ?? "—",
    }),
    helper.display({
      id: "organizer",
      header: "Organização",
      cell: ({ row }) => row.original.organizer.name,
    }),
    helper.accessor("difficulty", {
      header: "Dificuldade",
      enableSorting: true,
      cell: ({ getValue }) => difficultyLabels[getValue()],
    }),
    helper.accessor("distanceKm", {
      header: "Distância",
      cell: ({ getValue }) => (getValue() === null ? "—" : `${getValue()} km`),
    }),
    helper.display({
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setViewing(row.original)}
          >
            Visualizar
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setEditing(row.original);
              setFormOpen(true);
            }}
          >
            Editar
          </Button>
        </div>
      ),
    }),
  ]);

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => {
              setEditing(undefined);
              setFormOpen(true);
            }}
          >
            Novo roteiro
          </Button>
        </div>
        <SearchInput
          value={controls.search}
          onChange={controls.setSearch}
          placeholder="Pesquisar por título ou destino..."
        />
        {itineraries.isPending && !itineraries.data ? (
          <DataTableSkeleton columns={5} rows={10} />
        ) : itineraries.isError && !itineraries.data ? (
          <ErrorState
            title="Não foi possível carregar os roteiros."
            description="Tente novamente."
            action={
              <Button
                type="button"
                onClick={() => {
                  void itineraries.refetch();
                }}
              >
                Tentar novamente
              </Button>
            }
          />
        ) : itineraries.data && itineraries.data.items.length === 0 ? (
          <EmptyState
            title="Nenhum roteiro encontrado"
            description="Cadastre um roteiro ou ajuste a pesquisa."
          />
        ) : itineraries.data ? (
          <DataTable
            columns={columns}
            data={itineraries.data.items}
            sorting={controls.sorting}
            onSortingChange={controls.setSorting}
            pagination={controls.pagination}
            onPaginationChange={controls.setPagination}
            rowCount={itineraries.data.total}
          />
        ) : null}
        {itineraries.isError && itineraries.data && (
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
          if (!open) setEditing(undefined);
        }}
        title={editing ? "Editar roteiro" : "Novo roteiro"}
        description="Informe os dados conhecidos. Campos ausentes podem ser preenchidos depois."
      >
        {formOpen && (
          <ItineraryForm
            key={editing?.id ?? "new"}
            role={role}
            itinerary={editing}
            organizers={organizers.data ?? []}
            organizersPending={organizers.isPending}
            organizersError={organizers.isError}
            onRetryOrganizers={() => void organizers.refetch()}
            pending={save.isPending}
            onSubmit={(data) => save.mutate(data)}
            onCancel={() => {
              setFormOpen(false);
              setEditing(undefined);
            }}
          />
        )}
      </CrudFormDialog>

      <CrudFormDialog
        open={viewing !== undefined}
        onOpenChange={(open) => {
          if (!open) setViewing(undefined);
        }}
        title="Dados do roteiro"
      >
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="font-medium">Título</dt>
              <dd>{viewing.title}</dd>
            </div>
            <div>
              <dt className="font-medium">Organização</dt>
              <dd>{viewing.organizer.name}</dd>
            </div>
            <div>
              <dt className="font-medium">Descrição</dt>
              <dd>{viewing.description ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Destino principal</dt>
              <dd>{viewing.mainDestination ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Destinos adicionais</dt>
              <dd>{viewing.additionalDestinations.join(", ") || "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Atrativos</dt>
              <dd>{viewing.attractions.join(", ") || "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Modalidade</dt>
              <dd>{viewing.activityType ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Dificuldade</dt>
              <dd>
                {viewing.difficultyOriginal
                  ? `${difficultyLabels[viewing.difficulty]} (${viewing.difficultyOriginal})`
                  : difficultyLabels[viewing.difficulty]}
              </dd>
            </div>
            <div>
              <dt className="font-medium">Distância</dt>
              <dd>
                {viewing.distanceKm === null ? "—" : `${viewing.distanceKm} km`}
              </dd>
            </div>
            <div>
              <dt className="font-medium">Ganho de elevação</dt>
              <dd>
                {viewing.elevationGainM === null
                  ? "—"
                  : `${viewing.elevationGainM} m`}
              </dd>
            </div>
          </dl>
        )}
      </CrudFormDialog>
    </>
  );
}
