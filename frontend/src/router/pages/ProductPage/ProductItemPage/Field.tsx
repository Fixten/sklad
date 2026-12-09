import Typography from "@ui/Typography";

interface Props {
  label: string;
  value?: string | null;
}

export default function Field(props: Props) {
  return (
    <div className="flex flex-col gap-1">
      <Typography variant="caption" className="text-muted-foreground">
        {props.label}
      </Typography>
      <Typography variant="data">{props.value ?? "не указано"}</Typography>
    </div>
  );
}
