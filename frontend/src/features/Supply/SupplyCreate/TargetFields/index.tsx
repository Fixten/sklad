import { FieldGroup } from "@ui/InputFieldGroup";

import SearchField from "./SearchField";
import TargetPickers from "./TargetPickers";

interface Props {
  rowId: number;
}

export default function TargetFields({ rowId }: Props) {
  return (
    <FieldGroup className="gap-6">
      <SearchField rowId={rowId} />
      <TargetPickers rowId={rowId} />
    </FieldGroup>
  );
}
