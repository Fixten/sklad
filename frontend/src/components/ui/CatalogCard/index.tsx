import Card from "@ui/Card";

export interface CatalogCardProps {
  title: string;
  to?: string;
  description?: string;
  content: React.ReactNode;
  actions?: React.ReactNode;
  archived?: boolean;
}

export default function CatalogCard(props: CatalogCardProps) {
  return (
    <Card
      title={props.title}
      titleTo={props.to}
      description={props.description}
      action={props.actions}
      hidden={props.archived}
      hiddenLabel="Архив"
    >
      <div className="flex flex-col gap-2">{props.content}</div>
    </Card>
  );
}
