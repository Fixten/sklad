import pathsRouter from "@/router/paths.router";
import Link from "@ui/Link";
import Typography from "@ui/Typography";

export default function SuppliersEmpty() {
  return (
    <div className="col-span-full flex flex-col items-center gap-2 py-8 text-center">
      <Typography variant="caption" className="text-muted-foreground">
        Поставщиков нет
      </Typography>
      <Link to={pathsRouter.supplierNew}>Добавить поставщика</Link>
    </div>
  );
}
