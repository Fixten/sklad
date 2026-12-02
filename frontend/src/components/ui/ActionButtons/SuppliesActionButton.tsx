import { ClipboardListIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";

interface SuppliesActionButtonProps {
  onClick: () => void;
}

export default function SuppliesActionButton(props: SuppliesActionButtonProps) {
  return (
    <IconButton aria-label="Поставки" title="Поставки" onClick={props.onClick}>
      <ClipboardListIcon aria-hidden="true" />
    </IconButton>
  );
}
