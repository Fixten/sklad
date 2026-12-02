import type { ReactNode } from "react";

import type { SupplierModel } from "@/features/Supplier/Supplier.model";
import CatalogCard from "@/router/pages/MaterialPage/Catalog/CatalogCard";
import { ExternalLink } from "@ui/Link";
import Typography from "@ui/Typography";

interface Props {
  supplier: SupplierModel;
  to?: string;
  actions?: ReactNode;
}

export default function SupplierCard(props: Props) {
  return (
    <CatalogCard
      title={props.supplier.name}
      to={props.to}
      description={props.supplier.description ?? ""}
      actions={props.actions}
      hidden={!!props.supplier.deleted_at}
      content={
        <>
          {props.supplier.contact ? (
            <Typography variant="caption">
              {`Контакт: ${props.supplier.contact}`}
            </Typography>
          ) : null}
          {props.supplier.url ? (
            <ExternalLink href={props.supplier.url} className="type-caption">
              Ссылка
            </ExternalLink>
          ) : null}
        </>
      }
    />
  );
}
