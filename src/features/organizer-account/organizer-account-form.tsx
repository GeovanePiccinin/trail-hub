"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getOrganizers } from "@/features/organizer/organizer.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AccountItem } from "./organizer-account.query";

export function OrganizerAccountForm({
  account,
  pending,
  onSubmit,
  onCancel,
}: {
  account?: AccountItem;
  pending: boolean;
  onSubmit: (data: {
    name: string;
    email: string;
    organizerId?: string;
  }) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(account?.name ?? "");
  const [email, setEmail] = useState(account?.email ?? "");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<{ id: string; name: string }>();
  const organizers = useQuery({
    queryKey: ["account-organizers", search, page],
    enabled: !account,
    queryFn: () =>
      getOrganizers({
        search,
        page,
        pageSize: 20,
        status: "all",
        sortBy: "name",
        sortDirection: "asc",
      }),
  });
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          name,
          email,
          ...(!account && selected ? { organizerId: selected.id } : {}),
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="account-name">Nome</Label>
        <Input
          id="account-name"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={pending}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="account-email">E-mail</Label>
        <Input
          id="account-email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={pending}
        />
        {account && (
          <p className="text-sm text-muted-foreground">
            Alterar o e-mail revoga sessões e exige definir uma nova senha.
          </p>
        )}
      </div>
      {account ? (
        <p className="text-sm">Organização: {account.organizer.name}</p>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="account-org-search">Pesquisar organização</Label>
          <Input
            id="account-org-search"
            maxLength={100}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            disabled={pending}
          />
          <Label htmlFor="account-organizer">Organização</Label>
          <select
            id="account-organizer"
            className="w-full rounded-md border bg-background px-3 py-2"
            required
            disabled={pending || organizers.isPending || organizers.isError}
            value={selected?.id ?? ""}
            onChange={(event) => {
              const item = organizers.data?.items.find(
                (option) => option.id === event.target.value,
              );
              if (item) setSelected({ id: item.id, name: item.name });
            }}
          >
            <option value="">Selecione uma organização</option>
            {selected &&
              !organizers.data?.items.some(
                (item) => item.id === selected.id,
              ) && <option value={selected.id}>{selected.name}</option>}
            {organizers.data?.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.isActive ? "" : " (inativa)"}
              </option>
            ))}
          </select>
          {organizers.isPending && (
            <p role="status">Carregando organizações...</p>
          )}
          {organizers.isError && (
            <p role="alert">
              Não foi possível carregar organizações.{" "}
              <Button
                type="button"
                variant="outline"
                onClick={() => void organizers.refetch()}
              >
                Tentar novamente
              </Button>
            </p>
          )}
          {organizers.data?.items.length === 0 && (
            <p>Nenhuma organização encontrada.</p>
          )}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={page <= 1 || pending}
              onClick={() => setPage((value) => value - 1)}
            >
              Anterior
            </Button>
            <span>Página {page}</span>
            <Button
              type="button"
              variant="outline"
              disabled={
                pending || !organizers.data || page >= organizers.data.pageCount
              }
              onClick={() => setPage((value) => value + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={pending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={pending || (!account && !selected)}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
