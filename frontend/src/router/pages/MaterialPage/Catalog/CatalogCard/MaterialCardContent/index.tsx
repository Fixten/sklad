import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import summarizeNames from "@/lib/summarizeNames";
import Fact from "@ui/Fact";
import Typography from "@ui/Typography";

interface Props {
  type?: MaterialTypeModel;
  variants: VariantModel[];
}

export default function MaterialCardContent(props: Props) {
  const names = props.variants.map((variant) => variant.name);
  const summary = summarizeNames(names);

  return (
    <>
      {props.type ? (
        <Typography variant="caption" className="text-muted-foreground">
          {props.type.name}
        </Typography>
      ) : null}
      <Fact label="Варианты" value={props.variants.length} />
      {summary ? (
        <Typography variant="caption" className="text-muted-foreground">
          {summary}
        </Typography>
      ) : null}
    </>
  );
}
