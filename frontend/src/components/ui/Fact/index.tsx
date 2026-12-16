import Typography from "@ui/Typography";

interface Props {
  label: string;
  value: React.ReactNode;
}

export default function Fact(props: Props) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <Typography variant="label" className="text-muted-foreground">
        {props.label}
      </Typography>
      <Typography variant="data">{props.value}</Typography>
    </div>
  );
}

export type { Props as FactProps };
