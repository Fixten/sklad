import type { SupplyModel } from "@/features/Supply/Supply.model";
import OptionPicker from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";
import Typography from "@ui/Typography";

import { remainingLabel, supplyLabel, priceLabel } from "./labels";
import SelectedSupply from "./SelectedSupply";

interface Props {
  supplies: SupplyModel[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  takes?: ReadonlyMap<number, number>;
  error?: string;
}

function switchItems(items: string[], from: number, to: number) {
  const next = [...items];
  const moved = next[from];
  if (moved === undefined) return next;
  next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export default function SupplyPicker(props: Props) {
  const options: OptionPickerOption[] = props.supplies
    .filter((supply) => !props.selectedIds.includes(String(supply.id)))
    .map((supply) => ({
      value: String(supply.id),
      label: `${supplyLabel(supply)} · ${remainingLabel(supply)} · ${priceLabel(supply)}`,
    }));
  const supplyById = new Map(
    props.supplies.map((supply) => [String(supply.id), supply]),
  );

  function emptyLabel() {
    if (props.supplies.length === 0) return "Нет поставок для этого материала";
    if (options.length === 0) return "Все поставки уже выбраны";
    return undefined;
  }

  function move(from: number, to: number) {
    props.onChange(switchItems(props.selectedIds, from, to));
  }

  function remove(id: string) {
    props.onChange(props.selectedIds.filter((value) => value !== id));
  }

  return (
    <div className="flex flex-col gap-3">
      <OptionPicker
        label="Поставка"
        placeholder="Выберите поставку"
        emptyLabel={emptyLabel()}
        error={props.error}
        value=""
        options={options}
        onSelect={(value) => {
          if (value && !props.selectedIds.includes(value)) {
            props.onChange([...props.selectedIds, value]);
          }
        }}
      />
      {props.selectedIds.map((id, index) => (
        <SelectedSupply
          key={id}
          id={id}
          supply={supplyById.get(id)}
          index={index}
          total={props.selectedIds.length}
          take={props.takes?.get(Number(id))}
          onMoveUp={() => move(index, index - 1)}
          onMoveDown={() => move(index, index + 1)}
          onRemove={() => remove(id)}
        />
      ))}
      {props.selectedIds.length === 0 ? (
        <Typography variant="caption" className="text-muted-foreground">
          Поставки не выбраны
        </Typography>
      ) : null}
    </div>
  );
}
