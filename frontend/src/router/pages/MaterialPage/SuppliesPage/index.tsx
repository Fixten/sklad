import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { useSupplyMutations } from "@/features/Supply/useSupply";
import PageLayout from "@/layout/PageLayout";
import CardGrid from "@/router/pages/MaterialPage/Catalog/CardGrid";
import SearchField from "@/router/pages/MaterialPage/Catalog/SearchField";
import { CreateActionButton } from "@ui/ActionButtons";
import { Button } from "@ui/Button";
import EntityActions from "@ui/EntityActions";
import { toastError, toastSuccess } from "@ui/Toast";

import SuppliesEmpty from "./SuppliesEmpty";
import SupplyCard from "./SupplyCard";
import useSuppliesView from "./useSuppliesView";
import VariantSummary from "./VariantSummary";

export default function SuppliesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showHidden, setShowHidden] = useState(false);
  const view = useSuppliesView(searchParams.get("variant"), showHidden);
  const mutations = useSupplyMutations();
  const effectiveShowHidden = view.hasHidden && showHidden;

  return (
    <PageLayout
      title={view.variant ? `Поставки — ${view.variant.name}` : "Поставки"}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <CreateActionButton
            label="Добавить поставку"
            onClick={() => void navigate(view.createTo)}
          />
        </div>
      }
    >
      {view.variant && !view.loading ? (
        <VariantSummary variant={view.variant} stock={view.stock} />
      ) : null}
      <SearchField value={view.query} onChange={view.setQuery} />
      {view.hasHidden && (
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
        loading={view.loading}
        count={view.items.length}
        empty={<SuppliesEmpty createTo={view.createTo} />}
      >
        {view.items.map((item) => {
          const hidden = !!item.supply.deleted_at;
          return (
            <SupplyCard
              key={item.supply.id}
              supply={item.supply}
              context={item.context}
              to={item.to}
              actions={
                <EntityActions
                  isHidden={hidden}
                  onDelete={() =>
                    mutations.removeMutation.mutate(item.supply.id, {
                      onSuccess: () => toastSuccess("Удалено"),
                    })
                  }
                  onRestore={() =>
                    mutations.restoreMutation.mutate(item.supply.id, {
                      onSuccess: () => toastSuccess("Восстановлено"),
                      onError: () =>
                        toastError("Не удалось восстановить поставку"),
                    })
                  }
                  deleteBusy={mutations.removeMutation.isPending}
                  restoreBusy={mutations.restoreMutation.isPending}
                />
              }
            />
          );
        })}
      </CardGrid>
    </PageLayout>
  );
}
