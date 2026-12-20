import { ErrorMessages } from "@/constants/Errors";

export const PHOTO_TYPE_MESSAGE = "Неподдерживаемый тип изображения.";
export const PHOTO_TOO_LARGE_MESSAGE = "Изображение больше 5 МБ.";

const userMessages: Record<string, string> = {
  [ErrorMessages.NAME_RESERVED_BY_HIDDEN]:
    "Скрыто, восстановите, чтобы продолжить.",
  [ErrorMessages.NAME_ALREADY_EXISTS]: "Такое имя уже занято.",
  [ErrorMessages.REFERENCED_ITEM_DELETED]:
    "Скрыто, восстановите, чтобы продолжить.",
  [ErrorMessages.VARIANT_ALREADY_IN_TEMPLATE]: "Этот вариант уже добавлен.",
  [ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED]: PHOTO_TYPE_MESSAGE,
  [ErrorMessages.PHOTO_TOO_LARGE]: PHOTO_TOO_LARGE_MESSAGE,
  [ErrorMessages.INSUFFICIENT_SUPPLY_STOCK]:
    "Недостаточно материала на выбранных поставках.",
  [ErrorMessages.INVALID_MODE]: "Некорректный способ создания экземпляра.",
  [ErrorMessages.MATERIALS_DO_NOT_MATCH_TEMPLATE]:
    "Материалы экземпляра не соответствуют изделию.",
  [ErrorMessages.INVALID_BATCH_COUNT]:
    "Количество экземпляров в партии должно быть от 1 до 100.",
  [ErrorMessages.SUPPLY_NOT_SELECTABLE]: "Выбранная поставка недоступна.",
  [ErrorMessages.DUPLICATE_SUPPLY_SELECTION]:
    "Поставка выбрана несколько раз в одной строке.",
  [ErrorMessages.QUANTITY_NEGATIVE]: "Количество не может быть отрицательным.",
  [ErrorMessages.COST_EDIT_WHILE_SOLD]:
    "Нельзя изменять себестоимость проданного экземпляра.",
  [ErrorMessages.ITEM_NOT_FOUND]: "Запись не найдена.",
  [ErrorMessages.ITEM_TO_DELETE_NOT_FOUND]: "Запись не найдена.",
};

export const userMessage = (message: string) =>
  userMessages[message] ?? message;
