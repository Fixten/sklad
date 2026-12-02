import { isFeatureEnabled } from "@/config/features";

import CreateActionButton from "./CreateActionButton";

interface AddSupplyActionButtonProps {
  hidden?: boolean;
  onClick: () => void;
}

export default function AddSupplyActionButton(
  props: AddSupplyActionButtonProps,
) {
  if (!isFeatureEnabled("supply") || props.hidden) {
    return null;
  }

  return (
    <CreateActionButton label="Добавить поставку" onClick={props.onClick} />
  );
}
