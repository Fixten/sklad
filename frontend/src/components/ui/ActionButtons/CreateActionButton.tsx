import { PlusIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";

interface CreateActionButtonProps {
  label: string;
  onClick: () => void;
}

export default function CreateActionButton(props: CreateActionButtonProps) {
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
