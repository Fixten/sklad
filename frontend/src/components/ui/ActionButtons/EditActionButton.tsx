import { PencilIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";

interface EditActionButtonProps {
  deleted?: boolean;
  onClick: () => void;
}

export default function EditActionButton(props: EditActionButtonProps) {
  const label = props.deleted ? "Переименовать" : "Редактировать";

  return (
    <IconButton aria-label={label} title={label} onClick={props.onClick}>
      <PencilIcon aria-hidden="true" />
    </IconButton>
  );
}
