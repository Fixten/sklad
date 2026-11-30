import { ClipboardListIcon, PencilIcon, PlusIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";

interface EditActionButtonProps {
  deleted?: boolean;
  onClick: () => void;
}

export function EditActionButton(props: EditActionButtonProps) {
  const label = props.deleted ? "Переименовать" : "Редактировать";

  return (
    <IconButton aria-label={label} title={label} onClick={props.onClick}>
      <PencilIcon aria-hidden="true" />
    </IconButton>
  );
}

interface CreateActionButtonProps {
  label: string;
  onClick: () => void;
}

export function CreateActionButton(props: CreateActionButtonProps) {
  return (
    <IconButton
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
    >
      <PlusIcon aria-hidden="true" />
    </IconButton>
  );
}

interface SuppliesActionButtonProps {
  onClick: () => void;
}

export function SuppliesActionButton(props: SuppliesActionButtonProps) {
  return (
    <IconButton aria-label="Поставки" title="Поставки" onClick={props.onClick}>
      <ClipboardListIcon aria-hidden="true" />
    </IconButton>
  );
}
