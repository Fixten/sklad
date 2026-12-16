import { CopyIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";

interface Props {
  onClick: () => void;
}

export default function DuplicateActionButton(props: Props) {
  return (
    <IconButton
      aria-label="Дублировать"
      title="Дублировать"
      onClick={props.onClick}
    >
      <CopyIcon aria-hidden="true" />
    </IconButton>
  );
}
