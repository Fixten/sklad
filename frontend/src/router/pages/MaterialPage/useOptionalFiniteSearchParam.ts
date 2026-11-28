import { useSearchParams } from "react-router";

import { parseOptionalFiniteParam } from "./parseOptionalFiniteParam";

export function useOptionalFiniteSearchParam(key: string): number | undefined {
  const [searchParams] = useSearchParams();
  return parseOptionalFiniteParam(searchParams.get(key));
}
