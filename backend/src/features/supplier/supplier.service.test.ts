import { ErrorMessages } from "@/constants/Errors.js";

import SupplyService from "../supply/supply.service.js";

import SupplierRepository from "./supplier.repository.js";
import { SupplierSchema } from "./supplier.schema.js";
import SupplierService from "./supplier.service.js";

jest.mock("../supply/supply.service.js");
jest.mock("./supplier.repository.js");

function row(overrides: Partial<SupplierSchema> = {}): SupplierSchema {
  return {
    id: 1,
    created_at: new Date(),
    updated_at: null,
    deleted_at: null,
    name: "Lumber Co",
    description: null,
    url: null,
    contact: null,
    ...overrides,
  };
}

describe("SupplierService", () => {
  let repo: jest.Mocked<SupplierRepository>;
  let supply: jest.Mocked<SupplyService>;
  let service: SupplierService;

  beforeEach(() => {
    repo = new SupplierRepository() as jest.Mocked<SupplierRepository>;
    supply = new SupplyService(
      {} as never,
    ) as unknown as jest.Mocked<SupplyService>;
    service = new SupplierService(repo, supply);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getAll", () => {
    test("returns all suppliers including soft-deleted", () => {
      const rows = [row(), row({ id: 2, deleted_at: new Date() })];
      repo.getAll.mockReturnValue(rows);

      expect(service.getAll()).toBe(rows);
    });
  });

  describe("create", () => {
    test("stores the name and defaults the optional fields to null", () => {
      repo.getAll.mockReturnValue([]);
      repo.create.mockImplementation((value) => row(value));

      service.create({ name: "Lumber Co" });

      expect(repo.create).toHaveBeenCalledWith({
        name: "Lumber Co",
        description: null,
        url: null,
        contact: null,
      });
    });

    test("rejects a name already used by another active supplier", () => {
      repo.getAll.mockReturnValue([row({ name: "Lumber Co" })]);

      expect(() => service.create({ name: "lumber co" })).toThrow(
        ErrorMessages.NAME_ALREADY_EXISTS,
      );
      expect(repo.create).not.toHaveBeenCalled();
    });

    test("rejects a name held by a soft-deleted supplier", () => {
      repo.getAll.mockReturnValue([
        row({ name: "Lumber Co", deleted_at: new Date() }),
      ]);

      expect(() => service.create({ name: "lumber co" })).toThrow(
        ErrorMessages.NAME_RESERVED_BY_HIDDEN,
      );
      expect(repo.create).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    test("updates a supplier keeping its own name", () => {
      repo.getById.mockReturnValue(row());
      repo.getAll.mockReturnValue([row()]);

      service.update(1, { name: "lumber co", contact: "mail" });

      expect(repo.update).toHaveBeenCalledWith(1, {
        name: "lumber co",
        contact: "mail",
      });
    });

    test("rejects a name taken by another active supplier", () => {
      repo.getById.mockReturnValue(row({ id: 1 }));
      repo.getAll.mockReturnValue([row({ id: 2, name: "Lumber Co" })]);

      expect(() => service.update(1, { name: "Lumber Co" })).toThrow(
        ErrorMessages.NAME_ALREADY_EXISTS,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    test("rejects renaming onto a soft-deleted supplier's name", () => {
      repo.getById.mockReturnValue(row({ id: 1 }));
      repo.getAll.mockReturnValue([
        row({ id: 2, name: "Lumber Co", deleted_at: new Date() }),
      ]);

      expect(() => service.update(1, { name: "lumber co" })).toThrow(
        ErrorMessages.NAME_RESERVED_BY_HIDDEN,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    test("renames a soft-deleted supplier when only the name changes", () => {
      repo.getById.mockReturnValue(row({ deleted_at: new Date() }));
      repo.getAll.mockReturnValue([]);

      service.update(1, { name: "New Co" });

      expect(repo.update).toHaveBeenCalledWith(1, { name: "New Co" });
    });

    test("rejects a non-name edit on a soft-deleted supplier", () => {
      repo.getById.mockReturnValue(row({ deleted_at: new Date() }));

      expect(() => service.update(1, { description: "late" })).toThrow(
        ErrorMessages.ITEM_DELETED,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    test("rejects an empty patch on a soft-deleted supplier", () => {
      repo.getById.mockReturnValue(row({ deleted_at: new Date() }));

      expect(() => service.update(1, {})).toThrow(ErrorMessages.ITEM_DELETED);
      expect(repo.update).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    test("hard deletes a supplier without supplies", () => {
      supply.getAllBySupplier.mockReturnValue([]);

      service.delete(1);

      expect(repo.hardDelete).toHaveBeenCalledWith(1);
      expect(repo.softDelete).not.toHaveBeenCalled();
    });

    test("soft deletes a supplier referenced by a supply", () => {
      supply.getAllBySupplier.mockReturnValue([{} as never]);

      service.delete(1);

      expect(repo.softDelete).toHaveBeenCalledWith(1);
      expect(repo.hardDelete).not.toHaveBeenCalled();
    });
  });

  describe("restore", () => {
    test("restores a supplier whose name is still free", () => {
      repo.getById.mockReturnValue(row({ deleted_at: new Date() }));
      repo.getAll.mockReturnValue([]);
      repo.restore.mockImplementation((id) => row({ id }));

      service.restore(1);

      expect(repo.restore).toHaveBeenCalledWith(1);
    });

    test("restores a supplier even when another active row uses the name", () => {
      repo.getById.mockReturnValue(row({ deleted_at: new Date() }));
      repo.restore.mockImplementation((id) => row({ id }));

      service.restore(1);

      expect(repo.restore).toHaveBeenCalledWith(1);
    });
  });
});
