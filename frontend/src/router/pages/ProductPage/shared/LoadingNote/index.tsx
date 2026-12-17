import { cn } from "cn";

import { Spinner } from "@ui/Spinner";
import Typography from "@ui/Typography";

interface Props {
  className?: string;
}

export default function LoadingNote(props: Props) {
  return (
    <div className={cn("flex items-center gap-3", props.className)}>
      <Spinner />
      <Typography variant="caption" className="text-muted-foreground">
        Загрузка…
      </Typography>
    </div>
  );
}
