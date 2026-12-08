import PageLayout from "@/layout/PageLayout";
import Typography from "@ui/Typography";

export default function CreateProductPage() {
  return (
    <PageLayout title="Добавить изделие">
      <Typography variant="caption" className="text-muted-foreground">
        Здесь будет форма добавления изделия.
      </Typography>
    </PageLayout>
  );
}
