import { useState } from "react";
import { generatePath, useNavigate } from "react-router";

import useSupplierData, {
  useSupplierMutations,
} from "@/features/Supplier/useSupplier";
import PageLayout from "@/layout/PageLayout";
import CardGrid from "@/router/pages/MaterialPage/Catalog/CardGrid";
import SearchField from "@/router/pages/MaterialPage/Catalog/SearchField";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { toastError, toastSuccess } from "@ui/Toast";

import { AddSupplyActionButton, CreateActionButton } from "@ui/ActionButtons";
import EntityActions from "../EntityActions";

import SupplierCard from "./SupplierCard";
import SuppliersEmpty from "./SuppliersEmpty";

export default function SuppliersPage() {
  const suppliers = useSupplierData();
  const mutations = useSupplierMutations();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [showHidden, setShowHidden] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const matching = suppliers
    .getAllData()
    .filter((supplier) =>
      supplier.name.toLowerCase().includes(normalizedQuery),
    );
  const hasHidden = matching.some((supplier) => !!supplier.deleted_at);
  const effectiveShowHidden = hasHidden && showHidden;
  const visible = effectiveShowHidden
    ? matching
    : matching.filter((supplier) => !supplier.deleted_at);

  return (
    <PageLayout
      title="Поставщики"
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <CreateActionButton
            label="Добавить поставщика"
            onClick={() => void navigate(pathsRouter.supplierNew)}
          />
        </div>
      }
    >
      <SearchField value={query} onChange={setQuery} />
      {hasHidden && (
        <div className="flex flex-wrap items-center justify-end gap-4">
          <Button
            onClick={() => setShowHidden((value) => !value)}
            aria-pressed={effectiveShowHidden}
            variant="ghost"
          >
            {effectiveShowHidden ? "Скрыть скрытые" : "Показать скрытые"}
          </Button>
        </div>
      )}
      <CardGrid
        loading={suppliers.query.isLoading}
        count={visible.length}
        empty={<SuppliersEmpty />}
      >
        {visible.map((supplier) => {
          const hidden = !!supplier.deleted_at;
          return (
            <SupplierCard
              key={supplier.id}
              supplier={supplier}
              to={generatePath(pathsRouter.supplierItem, {
                id: String(supplier.id),
              })}
              actions={
                <>
                  <AddSupplyActionButton
                    hidden={hidden}
                    onClick={() => {
                      void navigate(
                        `${pathsRouter.supply}?supplier=${String(supplier.id)}`,
                      );
                    }}
                  />
                  <EntityActions
                    isHidden={hidden}
                    onDelete={() =>
                      mutations.removeMutation.mutate(supplier.id, {
                        onSuccess: () => toastSuccess("Удалено"),
                        onError: () =>
                          toastError("Не удалось удалить поставщика"),
                      })
                    }
                    onRestore={() =>
                      mutations.restoreMutation.mutate(supplier.id, {
                        onSuccess: () => toastSuccess("Восстановлено"),
                        onError: () =>
                          toastError("Не удалось восстановить поставщика"),
                      })
                    }
                    deleteBusy={mutations.removeMutation.isPending}
                    restoreBusy={mutations.restoreMutation.isPending}
                  />
                </>
              }
            />
          );
        })}
      </CardGrid>
    </PageLayout>
  );
}
