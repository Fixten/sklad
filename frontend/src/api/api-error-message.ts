import { ErrorMessages } from "@/constants/Errors";

const userMessages: Record<string, string> = {
  [ErrorMessages.NAME_RESERVED_BY_HIDDEN]:
    "Скрыто, восстановите, чтобы продолжить.",
  [ErrorMessages.NAME_ALREADY_EXISTS]: "Такое имя уже занято.",
  [ErrorMessages.REFERENCED_ITEM_DELETED]:
    "Скрыто, восстановите, чтобы продолжить.",
  [ErrorMessages.VARIANT_ALREADY_IN_TEMPLATE]: "Этот вариант уже добавлен.",
  [ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED]: "Неподдерживаемый тип изображения.",
  [ErrorMessages.PHOTO_TOO_LARGE]: "Изображение больше 5 МБ.",
  [ErrorMessages.INSUFFICIENT_SUPPLY_STOCK]:
    "Недостаточно материала на выбранных поставках.",
};

export const userMessage = (message: string) =>
  userMessages[message] ?? message;
