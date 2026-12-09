import EntityActions from "@ui/EntityActions";

import useDeleteProductItem, {
  productItemDeleteCaption,
} from "../useDeleteProductItem";

interface Props {
  id: number;
}

export default function ProductCardActions(props: Props) {
  const deleteItem = useDeleteProductItem(props.id);

  return (
    <EntityActions
      isHidden={false}
      onDelete={deleteItem.remove}
      onRestore={() => undefined}
      deleteBusy={deleteItem.pending}
      deleteCaption={productItemDeleteCaption}
    />
  );
}
