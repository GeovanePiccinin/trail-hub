"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CrudConfirmDialog } from "@/components/crud/crud-confirm-dialog";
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
  activateOrganizerAction,
  createOrganizerAction,
  deactivateOrganizerAction,
  getOrganizers,
  updateOrganizerAction,
} from "./organizer.actions";
import type { OrganizerItem, OrganizerListQuery } from "./organizer.query";
import type { OrganizerData } from "./organizer.schema";
import { OrganizerForm } from "./organizer-form";

type SortField = OrganizerListQuery["sortBy"];

export function OrganizerContainer() {
  const queryClient = useQueryClient();
  const controls = useListControls<SortField>({ initialPageSize: 10 });
  const [status, setStatus] = useState<OrganizerListQuery["status"]>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OrganizerItem>();
  const [viewing, setViewing] = useState<OrganizerItem>();
  const [changing, setChanging] = useState<OrganizerItem>();
  const firstSort = controls.sorting[0];
  const sortBy: SortField =
    firstSort?.id === "isActive" || firstSort?.id === "createdAt"
      ? firstSort.id
      : "name";
  const query: OrganizerListQuery = {
    search: controls.debouncedSearch,
    status,
    page: controls.pagination.pageIndex + 1,
    pageSize: controls.pagination.pageSize,
    sortBy,
    sortDirection: firstSort?.desc ? "desc" : "asc",
  };
  const items = useQuery({
    queryKey: ["organizers", query],
    queryFn: () => getOrganizers(query),
    placeholderData: (previous) => previous,
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["organizers"] });
  const errorToast = (error: unknown) =>
    toast.error(
      error instanceof Error
        ? error.message
        : "Não foi possível concluir a operação.",
    );
  const save = useMutation({
    mutationFn: async (data: OrganizerData) => {
      if (editing) await updateOrganizerAction({ id: editing.id, ...data });
      else await createOrganizerAction(data);
    },
    onSuccess: async () => {
      toast.success(
        editing ? "Organizador atualizado." : "Organizador cadastrado.",
      );
      setFormOpen(false);
      setEditing(undefined);
      await refresh();
    },
    onError: errorToast,
  });
  const changeStatus = useMutation({
    mutationFn: (organizer: OrganizerItem) =>
      organizer.isActive
        ? deactivateOrganizerAction({ id: organizer.id })
        : activateOrganizerAction({ id: organizer.id }),
    onSuccess: async () => {
      toast.success("Situação atualizada.");
      setChanging(undefined);
      await refresh();
    },
    onError: errorToast,
  });
  const helper = createAppColumnHelper<OrganizerItem>();
  const columns = helper.columns([
    helper.accessor("name", { header: "Nome", enableSorting: true }),
    helper.accessor("isActive", {
      header: "Situação",
      enableSorting: true,
      cell: ({ getValue }) => (getValue() ? "Ativo" : "Inativo"),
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
          <Button
            type="button"
            variant="ghost"
            onClick={() => setChanging(row.original)}
          >
            {row.original.isActive ? "Inativar" : "Ativar"}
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
            Novo organizador
          </Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <SearchInput
            value={controls.search}
            onChange={controls.setSearch}
            placeholder="Pesquisar por nome..."
          />
          <label className="flex items-center gap-2 text-sm">
            Situação
            <select
              className="rounded-md border bg-background px-3 py-2"
              value={status}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "all" ||
                  value === "active" ||
                  value === "inactive"
                )
                  setStatus(value);
                controls.resetPagination();
              }}
            >
              <option value="all">Todos</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </label>
        </div>
        {items.isPending && !items.data ? (
          <DataTableSkeleton columns={3} rows={10} />
        ) : items.isError && !items.data ? (
          <ErrorState
            title="Não foi possível carregar os organizadores."
            description="Tente novamente."
            action={
              <Button
                type="button"
                onClick={() => {
                  void items.refetch();
                }}
              >
                Tentar novamente
              </Button>
            }
          />
        ) : items.data && items.data.items.length === 0 ? (
          <EmptyState
            title="Nenhum organizador encontrado"
            description="Cadastre um organizador ou ajuste os filtros."
          />
        ) : items.data ? (
          <DataTable
            columns={columns}
            data={items.data.items}
            sorting={controls.sorting}
            onSortingChange={controls.setSorting}
            pagination={controls.pagination}
            onPaginationChange={controls.setPagination}
            rowCount={items.data.total}
          />
        ) : null}
        {items.isError && items.data && (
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
        title={editing ? "Editar organizador" : "Novo organizador"}
        description="Informe os dados comerciais e canais de contato."
      >
        {formOpen && (
          <OrganizerForm
            key={editing?.id ?? "new"}
            organizer={editing}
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
        title="Dados do organizador"
      >
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="font-medium">Nome</dt>
              <dd>{viewing.name}</dd>
            </div>
            <div>
              <dt className="font-medium">Slug</dt>
              <dd>{viewing.slug}</dd>
            </div>
            <div>
              <dt className="font-medium">Situação</dt>
              <dd>{viewing.isActive ? "Ativo" : "Inativo"}</dd>
            </div>
            <div>
              <dt className="font-medium">Descrição</dt>
              <dd>{viewing.description ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">WhatsApp</dt>
              <dd>{viewing.whatsapp ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Instagram</dt>
              <dd>{viewing.instagramUrl ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Site</dt>
              <dd>{viewing.websiteUrl ?? "—"}</dd>
            </div>
          </dl>
        )}
      </CrudFormDialog>
      <CrudConfirmDialog
        open={changing !== undefined}
        onOpenChange={(open) => {
          if (!open && !changeStatus.isPending) setChanging(undefined);
        }}
        title={
          changing?.isActive ? "Inativar organizador?" : "Ativar organizador?"
        }
        description={
          changing?.isActive
            ? "Os usuários vinculados perderão acesso e precisarão entrar novamente após a reativação."
            : "Confirme que os contatos foram conferidos e autorizados para divulgação."
        }
        confirmLabel={changing?.isActive ? "Inativar" : "Ativar"}
        confirmDisabled={changeStatus.isPending}
        onConfirm={() => {
          if (changing) changeStatus.mutate(changing);
        }}
      />
    </>
  );
}
