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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useListControls } from "@/hooks/use-list-controls";
import {
  createAccountAction,
  getAccounts,
  issueAccountLinkAction,
  setAccountActiveAction,
  updateAccountAction,
} from "./organizer-account.actions";
import { OrganizerAccountForm } from "./organizer-account-form";
import type { AccountItem, AccountListQuery } from "./organizer-account.query";

type SortField = AccountListQuery["sortBy"];

export function OrganizerAccountContainer() {
  const queryClient = useQueryClient();
  const controls = useListControls<SortField>({ initialPageSize: 10 });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AccountItem>();
  const [viewing, setViewing] = useState<AccountItem>();
  const [changing, setChanging] = useState<AccountItem>();
  const [issuing, setIssuing] = useState<AccountItem>();
  const [link, setLink] = useState<string>();
  const sort = controls.sorting[0];
  const sortBy: SortField =
    sort?.id === "email" || sort?.id === "isActive" || sort?.id === "createdAt"
      ? sort.id
      : "name";
  const query: AccountListQuery = {
    search: controls.debouncedSearch,
    page: controls.pagination.pageIndex + 1,
    pageSize: controls.pagination.pageSize,
    sortBy,
    sortDirection: sort?.desc ? "desc" : "asc",
  };
  const accounts = useQuery({
    queryKey: ["organizer-accounts", query],
    queryFn: () => getAccounts(query),
    placeholderData: (previous) => previous,
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["organizer-accounts"] });
  const onError = (error: unknown) =>
    toast.error(
      error instanceof Error
        ? error.message
        : "Não foi possível concluir a operação.",
    );
  const save = useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      organizerId?: string;
    }) => {
      if (editing)
        await updateAccountAction({
          id: editing.id,
          name: data.name,
          email: data.email,
        });
      else await createAccountAction(data);
    },
    onSuccess: async () => {
      toast.success(
        editing
          ? "Conta atualizada."
          : "Conta cadastrada. Gere o link de primeiro acesso.",
      );
      setFormOpen(false);
      setEditing(undefined);
      await refresh();
    },
    onError,
  });
  const change = useMutation({
    mutationFn: (account: AccountItem) =>
      setAccountActiveAction({ id: account.id }, !account.isActive),
    onSuccess: async () => {
      toast.success("Situação atualizada.");
      setChanging(undefined);
      await refresh();
    },
    onError,
  });
  const issue = useMutation({
    mutationFn: async (account: AccountItem) => {
      setLink(await issueAccountLinkAction({ id: account.id }));
    },
    onSuccess: () => setIssuing(undefined),
    onError,
  });
  const helper = createAppColumnHelper<AccountItem>();
  const columns = helper.columns([
    helper.accessor("name", { header: "Nome", enableSorting: true }),
    helper.accessor("email", { header: "E-mail", enableSorting: true }),
    helper.display({
      id: "organizer",
      header: "Organização",
      cell: ({ row }) => row.original.organizer.name,
    }),
    helper.accessor("isActive", {
      header: "Situação",
      enableSorting: true,
      cell: ({ getValue }) => (getValue() ? "Ativa" : "Inativa"),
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
          <Button
            type="button"
            variant="ghost"
            disabled={!row.original.isActive}
            onClick={() => setIssuing(row.original)}
          >
            Gerar link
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
            Nova conta
          </Button>
        </div>
        <SearchInput
          value={controls.search}
          onChange={controls.setSearch}
          placeholder="Pesquisar por nome ou e-mail..."
        />
        {accounts.isPending && !accounts.data ? (
          <DataTableSkeleton columns={5} rows={10} />
        ) : accounts.isError && !accounts.data ? (
          <ErrorState
            title="Não foi possível carregar as contas."
            description="Tente novamente."
            action={
              <Button type="button" onClick={() => void accounts.refetch()}>
                Tentar novamente
              </Button>
            }
          />
        ) : accounts.data && accounts.data.items.length === 0 ? (
          <EmptyState
            title="Nenhuma conta encontrada"
            description="Cadastre uma conta ou ajuste a pesquisa."
          />
        ) : accounts.data ? (
          <DataTable
            columns={columns}
            data={accounts.data.items}
            sorting={controls.sorting}
            onSortingChange={controls.setSorting}
            pagination={controls.pagination}
            onPaginationChange={controls.setPagination}
            rowCount={accounts.data.total}
          />
        ) : null}
        {accounts.isError && accounts.data && (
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
        title={editing ? "Editar conta" : "Nova conta"}
        description="Informe os dados de acesso do organizador."
      >
        {formOpen && (
          <OrganizerAccountForm
            key={editing?.id ?? "new"}
            account={editing}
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
        title="Dados da conta"
      >
        {viewing && (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="font-medium">Nome</dt>
              <dd>{viewing.name}</dd>
            </div>
            <div>
              <dt className="font-medium">E-mail</dt>
              <dd>{viewing.email}</dd>
            </div>
            <div>
              <dt className="font-medium">Organização</dt>
              <dd>{viewing.organizer.name}</dd>
            </div>
            <div>
              <dt className="font-medium">Situação</dt>
              <dd>{viewing.isActive ? "Ativa" : "Inativa"}</dd>
            </div>
          </dl>
        )}
      </CrudFormDialog>
      <CrudConfirmDialog
        open={changing !== undefined}
        onOpenChange={(open) => {
          if (!open && !change.isPending) setChanging(undefined);
        }}
        title={changing?.isActive ? "Inativar conta?" : "Ativar conta?"}
        description={
          changing?.isActive
            ? "As sessões e links existentes serão revogados."
            : "Sessões anteriores não serão restauradas."
        }
        confirmLabel={changing?.isActive ? "Inativar" : "Ativar"}
        confirmDisabled={change.isPending}
        onConfirm={() => {
          if (changing) change.mutate(changing);
        }}
      />
      <CrudConfirmDialog
        open={issuing !== undefined}
        onOpenChange={(open) => {
          if (!open && !issue.isPending) setIssuing(undefined);
        }}
        title="Gerar link de acesso?"
        description="O link anterior será invalidado. Confirme a identidade do destinatário antes de enviar o novo link por um canal seguro."
        confirmLabel="Gerar link"
        confirmDisabled={issue.isPending}
        onConfirm={() => {
          if (issuing) issue.mutate(issuing);
        }}
      />
      <CrudFormDialog
        open={link !== undefined}
        onOpenChange={(open) => {
          if (!open) setLink(undefined);
        }}
        title="Link de acesso"
        description="Copie agora: o link não será exibido novamente e expira em 24 horas."
      >
        {link && (
          <div className="space-y-3">
            <Label htmlFor="account-link">Link de uso único</Label>
            <Input id="account-link" readOnly value={link} />
            <Button
              type="button"
              onClick={() => {
                void (async () => {
                  try {
                    await navigator.clipboard.writeText(link);
                    toast.success("Link copiado.");
                  } catch {
                    toast.error(
                      "Não foi possível copiar. Selecione e copie o link manualmente.",
                    );
                  }
                })();
              }}
            >
              Copiar link
            </Button>
          </div>
        )}
      </CrudFormDialog>
    </>
  );
}
