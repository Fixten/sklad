import { getTestDb, testSchema } from "../dbTestHelpers.js";

import { insertInDb } from "./insertInDb.js";
import insertOnConflictDoNothingInDb from "./insertOnConflictDoNothingInDb.js";

import type { TestDb } from "../dbTestHelpers.js";

describe("insertOnConflictDoNothingInDb", () => {
  let db: TestDb;

  beforeEach(() => {
    db = getTestDb();
  });

  afterEach(() => {
    db.close();
  });

  it("inserts when no conflicting row exists", () => {
    const result = insertOnConflictDoNothingInDb(
      db.client,
      testSchema,
      { id: 1, name: "test" },
      testSchema.id,
    );
    expect(result?.name).toBe("test");
    expect(db.client.select().from(testSchema).all()).toHaveLength(1);
  });

  it("does nothing when a conflicting row exists", () => {
    insertInDb(db.client, testSchema, { id: 1, name: "existing" });

    const result = insertOnConflictDoNothingInDb(
      db.client,
      testSchema,
      { id: 1, name: "new" },
      testSchema.id,
    );
    expect(result).toBeNull();

    const rows = db.client.select().from(testSchema).all();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.name).toBe("existing");
  });
});
