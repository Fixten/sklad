import InlineError from "@ui/InlineError";
import Typography from "@ui/Typography";

import LoadingNote from "../../shared/LoadingNote";

interface Props {
  loading: boolean;
  error: boolean;
  count: number;
  children: React.ReactNode;
  empty?: React.ReactNode;
}

export default function CardGrid(props: Props) {
  const loadingState = props.loading ? (
    <LoadingNote className="col-span-full justify-center py-8" />
  ) : undefined;

  const errorState =
    !props.loading && props.error ? (
      <div className="col-span-full">
        <InlineError message="Не удалось загрузить данные" />
      </div>
    ) : undefined;

  const emptyState =
    !props.loading && !props.error && props.count === 0
      ? (props.empty ?? (
          <Typography
            variant="caption"
            className="text-muted-foreground col-span-full py-8 text-center"
          >
            Изделий пока нет
          </Typography>
        ))
      : undefined;

  return (
    <div
      data-testid="product-catalog-list"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      {loadingState ?? errorState ?? emptyState ?? props.children}
    </div>
  );
}
