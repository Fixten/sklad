import type { SettingsModel } from "@/features/Settings/Settings.model";
import { createApiStub } from "@/test/apiStub";
import type { Routes } from "@/test/apiStub";

export const settingsRow = (workHourCost: number): SettingsModel => ({
  id: 1,
  work_hour_cost: workHourCost,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  deleted_at: null,
});

export const settingsRoutes = (workHourCost = 0): Routes => {
  let current = settingsRow(workHourCost);

  return {
    "/api/settings": {
      get: () => current,
      post: ({ body }) => {
        current = settingsRow(body.work_hour_cost);
        return current;
      },
    },
  };
};

export const stubSettingsApi = (workHourCost = 0) => {
  const originalFetch = window.fetch.bind(window);
  const { fetch } = createApiStub(settingsRoutes(workHourCost));
  window.fetch = fetch;

  return () => {
    window.fetch = originalFetch;
  };
};
