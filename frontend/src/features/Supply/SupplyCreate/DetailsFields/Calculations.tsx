import Typography from "@ui/Typography";

interface Props {
  label: string;
  value: string;
  formula: string;
}

export default function Calculations(props: Props) {
  return (
    <div className="flex items-start justify-between gap-6">
      <Typography variant="label" className="text-muted-foreground">
        {props.label}
      </Typography>
      <div className="flex flex-col items-end gap-1 text-right">
        <Typography variant="data">{props.value}</Typography>
        <Typography variant="caption" className="text-muted-foreground">
          {props.formula}
        </Typography>
      </div>
    </div>
  );
}
