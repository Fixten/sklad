import Typography from "@ui/Typography";

interface Props {
  loading: boolean;
  error: boolean;
  count: number;
  children: React.ReactNode;
  empty?: React.ReactNode;
}

export default function CardGrid(props: Props) {
  const loadingState = props.loading ? (
    <Typography
      variant="caption"
      className="text-muted-foreground col-span-full py-8 text-center"
    >
      Загрузка...
    </Typography>
  ) : undefined;

  const errorState =
    !props.loading && props.error ? (
      <Typography
        variant="caption"
        className="text-muted-foreground col-span-full py-8 text-center"
      >
        Не удалось загрузить данные
      </Typography>
    ) : undefined;

  const emptyState =
    !props.loading && !props.error && props.count === 0
      ? (props.empty ?? (
          <Typography
            variant="caption"
            className="text-muted-foreground col-span-full py-8 text-center"
          >
            Шаблонов пока нет
          </Typography>
        ))
      : undefined;

  return (
    <div
      data-testid="template-catalog-list"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      {loadingState ?? errorState ?? emptyState ?? props.children}
    </div>
  );
}
