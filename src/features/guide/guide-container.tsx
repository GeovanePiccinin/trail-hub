"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Role } from "@/generated/prisma/enums";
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
import type { ItineraryOrganizerOption } from "@/features/itinerary/itinerary.query";
import {
  createGuideAction,
  getGuides,
  updateGuideAction,
} from "./guide.actions";
import type { GuideItem, GuideListQuery } from "./guide.query";
import type { AdminGuideData, GuideData } from "./guide.schema";
import { GuideForm } from "./guide-form";

type SortField = GuideListQuery["sortBy"];

export function GuideContainer({ role }: { role: Role }) {
  const queryClient = useQueryClient();
  const controls = useListControls<SortField>({ initialPageSize: 10 });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GuideItem>();
  const sort = controls.sorting[0];
  const sortBy: SortField =
    sort?.id === "createdAt" || sort?.id === "updatedAt" ? sort.id : "name";
  const query: GuideListQuery = {
    search: controls.debouncedSearch,
    page: controls.pagination.pageIndex + 1,
    pageSize: controls.pagination.pageSize,
    sortBy,
    sortDirection: sort?.desc ? "desc" : "asc",
  };
  const guides = useQuery({
    queryKey: ["guides", query],
    queryFn: () => getGuides(query),
    placeholderData: (previous) => previous,
  });
  const organizers = useQuery<ItineraryOrganizerOption[]>({
    queryKey: ["itinerary-organizer-options"],
    queryFn: getItineraryOrganizerOptions,
    enabled: role === "ADMIN" && formOpen && !editing,
  });
  const save = useMutation({
    mutationFn: async (data: GuideData | AdminGuideData) => {
      if (editing) {
        await updateGuideAction({
          id: editing.id,
          name: data.name,
          email: data.email,
          cadastur: data.cadastur,
        });
      } else {
        await createGuideAction(data);
      }
    },
    onSuccess: async () => {
      toast.success(editing ? "Guia atualizado." : "Guia cadastrado.");
      setFormOpen(false);
      setEditing(undefined);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["guides"] }),
        queryClient.invalidateQueries({ queryKey: ["guide-options"] }),
        queryClient.invalidateQueries({ queryKey: ["trips"] }),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível concluir a operação.",
      ),
  });
  const helper = createAppColumnHelper<GuideItem>();
  const columns = helper.columns([
    helper.accessor("name", { header: "Nome", enableSorting: true }),
    helper.accessor("email", {
      header: "E-mail",
      cell: ({ getValue }) => getValue() ?? "—",
    }),
    helper.accessor("cadastur", {
      header: "Cadastur",
      cell: ({ getValue }) => getValue() ?? "—",
    }),
    helper.display({
      id: "organizer",
      header: "Organização",
      cell: ({ row }) => row.original.organizer.name,
    }),
    helper.display({
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex justify-end">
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
            Novo guia
          </Button>
        </div>
        <SearchInput
          value={controls.search}
          onChange={controls.setSearch}
          placeholder="Pesquisar por nome..."
        />
        {guides.isPending && !guides.data ? (
          <DataTableSkeleton columns={5} rows={10} />
        ) : guides.isError && !guides.data ? (
          <ErrorState
            title="Não foi possível carregar os guias."
            description="Tente novamente."
            action={
              <Button
                type="button"
                onClick={() => {
                  void guides.refetch();
                }}
              >
                Tentar novamente
              </Button>
            }
          />
        ) : guides.data && guides.data.items.length === 0 ? (
          <EmptyState
            title="Nenhum guia encontrado"
            description="Cadastre um guia ou ajuste a pesquisa."
          />
        ) : guides.data ? (
          <DataTable
            columns={columns}
            data={guides.data.items}
            sorting={controls.sorting}
            onSortingChange={controls.setSorting}
            pagination={controls.pagination}
            onPaginationChange={controls.setPagination}
            rowCount={guides.data.total}
          />
        ) : null}
      </div>

      <CrudFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open && save.isPending) return;
          setFormOpen(open);
          if (!open) setEditing(undefined);
        }}
        title={editing ? "Editar guia" : "Novo guia"}
        description="Guias podem ser vinculados aos passeios da organização."
      >
        {formOpen && (
          <GuideForm
            key={editing?.id ?? "new"}
            role={role}
            guide={editing}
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
    </>
  );
}
