import type { SupplierModel } from "@/features/Supplier/Supplier.model";
import { createApiStub } from "@/test/apiStub";

export const supplierFixtures: SupplierModel[] = [
  {
    id: 5,
    name: "Столярный двор",
    description: "Оптовая база",
    url: "https://example.com",
    contact: "+7 000 000-00-00",
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 6,
    name: "Лесная база",
    contact: "sales@example.com",
    created_at: "2026-01-01T00:00:00.000Z",
  },
];

export const stubSuppliersApi = (rows: SupplierModel[] = supplierFixtures) => {
  const originalFetch = window.fetch.bind(window);
  const { fetch } = createApiStub({
    "/api/supplier": { get: () => rows },
  });
  window.fetch = fetch;

  return () => {
    window.fetch = originalFetch;
  };
};
