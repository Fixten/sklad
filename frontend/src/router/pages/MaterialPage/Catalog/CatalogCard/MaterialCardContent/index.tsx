import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import summarizeNames from "@/lib/summarizeNames";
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
        <Typography variant="caption">{props.type.name}</Typography>
      ) : null}
      <Typography variant="caption">
        Варианты: {props.variants.length}
      </Typography>
      {summary ? <Typography variant="caption">{summary}</Typography> : null}
    </>
  );
}
