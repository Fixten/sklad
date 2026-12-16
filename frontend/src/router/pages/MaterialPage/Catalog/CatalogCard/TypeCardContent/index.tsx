import type { MaterialModel } from "@/features/Material/Material.model";
import summarizeNames from "@/lib/summarizeNames";
import Fact from "@ui/Fact";
import Typography from "@ui/Typography";

interface Props {
  materials: MaterialModel[];
}

export default function TypeCardContent(props: Props) {
  const names = props.materials.map((material) => material.name);
  const summary = summarizeNames(names);

  return (
    <>
      <Fact label="Материалы" value={props.materials.length} />
      {summary ? (
        <Typography variant="caption" className="text-muted-foreground">
          {summary}
        </Typography>
      ) : null}
    </>
  );
}
