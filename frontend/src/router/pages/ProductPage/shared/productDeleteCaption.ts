export function productDeleteCaption(unitCount: number): string {
  if (unitCount > 0) {
    return "У изделия есть экземпляры, поэтому оно будет перемещено в архив, а не удалено.";
  }

  return "У изделия нет экземпляров, поэтому оно будет удалено навсегда.";
}
