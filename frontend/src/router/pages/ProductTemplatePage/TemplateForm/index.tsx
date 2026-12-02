import FullTemplateForm, { type TemplateFormProps } from "./FullTemplateForm";
import RenameTemplateForm from "./RenameTemplateForm";

export default function TemplateForm(props: TemplateFormProps) {
  const isEdit = Boolean(props.template) && !props.duplicate;
  if (isEdit && props.template?.deleted_at) {
    return (
      <RenameTemplateForm template={props.template} onDone={props.onDone} />
    );
  }
  return <FullTemplateForm {...props} />;
}
