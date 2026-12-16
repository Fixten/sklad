import type { ReactNode } from "react";

import type { SupplierModel } from "@/features/Supplier/Supplier.model";
import CatalogCard from "@ui/CatalogCard";
import Fact from "@ui/Fact";
import { ExternalLink } from "@ui/Link";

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
            <Fact label="Контакт" value={props.supplier.contact} />
          ) : null}
          {props.supplier.url ? (
            <ExternalLink
              href={props.supplier.url}
              className="type-caption self-start"
            >
              Ссылка
            </ExternalLink>
          ) : null}
        </>
      }
    />
  );
}
