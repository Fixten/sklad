import { vi } from "vitest";

import { createApiStub } from "./apiStub";
import type { Routes, UrlRoute } from "./apiStub";

export { errorResponse, takeUnhandledRequests } from "./apiStub";

export const stubRoutes = (routes: Routes, urlRoutes: UrlRoute[] = []) => {
  const { fetch, requests } = createApiStub(routes, urlRoutes);
  vi.stubGlobal("fetch", vi.fn(fetch));

  return requests;
};
