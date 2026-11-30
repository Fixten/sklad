export function parseOptionalFiniteParam(
  param: string | null,
): number | undefined {
  if (!param) {
    return undefined;
  }
  const parsed = Number(param);
  if (!Number.isFinite(parsed)) {
    return undefined;
  }
  return parsed;
}
