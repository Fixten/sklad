import { ApiError } from "@/api/api-error";
import { ErrorMessages } from "@/constants/Errors";

const archivedNameConflict =
  "Имя занято архивным изделием. Восстановите его или выберите другое имя.";

export const productSaveErrorMessage = (error: unknown) => {
  if (!(error instanceof ApiError)) return "Не удалось сохранить";
  if (error.serverMessage === ErrorMessages.NAME_RESERVED_BY_HIDDEN) {
    return archivedNameConflict;
  }

  return error.message;
};
