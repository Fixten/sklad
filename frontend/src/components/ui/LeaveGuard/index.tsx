import { useBlocker } from "react-router";

import { Button } from "@ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@ui/Dialog";

interface Props {
  shouldBlock: boolean;
  title?: string;
  description?: string;
  stayLabel?: string;
  leaveLabel?: string;
  saveAndLeaveLabel?: string;
  discardAndLeaveLabel?: string;
  onSaveAndLeave?: () => void;
  onDiscardAndLeave?: () => void;
}

function LeaveGuard({
  shouldBlock,
  title = "Уйти?",
  description = "Данные не сохранены",
  stayLabel = "Остаться",
  leaveLabel = "Уйти",
  saveAndLeaveLabel,
  discardAndLeaveLabel,
  onSaveAndLeave,
  onDiscardAndLeave,
}: Props) {
  const blocker = useBlocker(shouldBlock);
  const hasDraftActions = Boolean(onSaveAndLeave && onDiscardAndLeave);

  return blocker.state === "blocked" ? (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) blocker.reset();
      }}
    >
      <DialogContent
        className={hasDraftActions ? "sm:max-w-fit" : "sm:max-w-sm"}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={blocker.reset}>
            {stayLabel}
          </Button>
          {hasDraftActions ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  onDiscardAndLeave?.();
                  blocker.proceed();
                }}
              >
                {discardAndLeaveLabel ?? leaveLabel}
              </Button>
              <Button
                onClick={() => {
                  onSaveAndLeave?.();
                  blocker.proceed();
                }}
              >
                {saveAndLeaveLabel ?? leaveLabel}
              </Button>
            </>
          ) : (
            <Button onClick={blocker.proceed}>{leaveLabel}</Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  ) : null;
}

export { LeaveGuard };
export type { Props as LeaveGuardProps };
