import type { SupplyModel } from "@/features/Supply/Supply.model";
import { ChevronDown, ChevronUp, Trash2 } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import OptionPicker from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";
import Typography from "@ui/Typography";

interface Props {
  supplies: SupplyModel[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

function switchItems(items: string[], from: number, to: number) {
  const next = [...items];
  const moved = next[from];
  if (moved === undefined) return next;
  next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

function supplyLabel(supply: SupplyModel) {
  const description = supply.description?.trim();
  if (description) return description;
  return `Поставка #${String(supply.id)}`;
}

export default function SupplyPicker(props: Props) {
  const options: OptionPickerOption[] = props.supplies
    .map((supply) => ({
      value: String(supply.id),
      label: supplyLabel(supply),
    }))
    .filter((option) => !props.selectedIds.includes(option.value));
  const labels = new Map(
    props.supplies.map((supply) => [String(supply.id), supplyLabel(supply)]),
  );

  return (
    <div className="flex flex-col gap-3">
      <OptionPicker
        label="Поставка"
        value=""
        options={options}
        onSelect={(value) => {
          if (value && !props.selectedIds.includes(value)) {
            props.onChange([...props.selectedIds, value]);
          }
        }}
      />
      {props.selectedIds.map((id, index) => (
        <div key={id} className="flex items-center gap-2">
          <Typography variant="caption" className="flex-1">
            {index + 1}. {labels.get(id) ?? `Поставка #${id}`}
          </Typography>
          {index > 0 ? (
            <IconButton
              variant="ghost"
              aria-label={`Переместить поставку ${String(index + 1)} выше`}
              onClick={() =>
                props.onChange(switchItems(props.selectedIds, index, index - 1))
              }
            >
              <ChevronUp aria-hidden="true" />
            </IconButton>
          ) : null}
          {index < props.selectedIds.length - 1 ? (
            <IconButton
              variant="ghost"
              aria-label={`Переместить поставку ${String(index + 1)} ниже`}
              onClick={() =>
                props.onChange(switchItems(props.selectedIds, index, index + 1))
              }
            >
              <ChevronDown aria-hidden="true" />
            </IconButton>
          ) : null}
          <IconButton
            variant="ghost"
            aria-label={`Убрать поставку ${String(index + 1)}`}
            onClick={() =>
              props.onChange(props.selectedIds.filter((value) => value !== id))
            }
          >
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      ))}
      {props.selectedIds.length === 0 ? (
        <Typography variant="caption" className="text-muted-foreground">
          Поставки не выбраны
        </Typography>
      ) : null}
    </div>
  );
}
