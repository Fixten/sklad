import { readdirSync } from "node:fs";

import { Express } from "express";
import request from "supertest";

import DbSingleton from "@/db/index.js";
import { getPhotosPath } from "@/features/materialVariant/utils/photoFile.js";

import { bodyOf, listOf, Row, supplyBatchBody } from "../e2eHelpers.js";
import { bootstrap, truncate } from "../e2eSetup.js";

interface MaterialType extends Row {
  name: string;
}

interface Material extends Row {
  name: string;
  material_type_id: number;
}

interface MaterialVariant extends Row {
  name: string;
  unit: string;
  material_id: number;
}

async function createTypeApp(app: Express, name = "Wood") {
  return request(app).post("/api/material-type").send({ name });
}

async function createType(app: Express, name = "Wood") {
  return bodyOf(await createTypeApp(app, name)) as MaterialType;
}

async function createMaterial(app: Express, typeId: number, name = "Oak") {
  const res = await request(app)
    .post("/api/material")
    .send({ name, material_type_id: typeId });
  return bodyOf(res) as Material;
}

async function createVariant(
  app: Express,
  materialId: number,
  name = "Oak plank",
  unit = "pieces",
) {
  const res = await request(app)
    .post("/api/material-variant")
    .send({ name, unit, material_id: materialId });
  return bodyOf(res) as MaterialVariant;
}

describe("catalog e2e", () => {
  let app: Express;

  beforeAll(() => {
    app = bootstrap();
  });

  afterAll(() => {
    DbSingleton.close();
  });

  beforeEach(() => {
    truncate();
  });

  describe("material types", () => {
    test("creates and lists material types", async () => {
      const created = await createType(app);
      expect(created.name).toBe("Wood");

      const res = await request(app).get("/api/material-type");
      expect(res.status).toBe(200);
      const list = listOf(res);
      expect(list).toHaveLength(1);
      expect(list[0]!.id).toBe(created.id);
    });

    test("returns the type by id and 404 for a missing one", async () => {
      const created = await createType(app);

      const found = await request(app).get(
        `/api/material-type/${String(created.id)}`,
      );
      expect(found.status).toBe(200);
      expect((bodyOf(found) as MaterialType).name).toBe("Wood");

      const missing = await request(app).get("/api/material-type/999");
      expect(missing.status).toBe(404);
    });

    test("rejects a duplicate active name with 409", async () => {
      await createType(app);
      const duplicate = await createTypeApp(app);
      expect(duplicate.status).toBe(409);
      expect(bodyOf(duplicate).message).toBe("Name already exists");
    });

    test("rejects reusing the name while the type is soft-deleted", async () => {
      const created = await createType(app);
      await request(app).post("/api/material").send({
        name: "Oak",
        material_type_id: created.id,
      });

      const deleted = await request(app).delete(
        `/api/material-type/${String(created.id)}`,
      );
      expect(deleted.status).toBe(200);

      const reserved = await createTypeApp(app);
      expect(reserved.status).toBe(409);
      expect(bodyOf(reserved).message).toBe(
        "Name is reserved by a hidden record",
      );

      const list = await request(app).get("/api/material-type");
      expect(listOf(list)).toHaveLength(0);
    });

    test("hard-deletes an unreferenced type and soft-deletes a referenced one", async () => {
      const unreferenced = await createType(app, "Plastic");
      await request(app).delete(
        `/api/material-type/${String(unreferenced.id)}`,
      );
      expect(listOf(await request(app).get("/api/material-type"))).toHaveLength(
        0,
      );

      const referenced = await createType(app);
      await createMaterial(app, referenced.id);
      await request(app).delete(`/api/material-type/${String(referenced.id)}`);
      expect(listOf(await request(app).get("/api/material-type"))).toHaveLength(
        0,
      );

      const byId = await request(app).get(
        `/api/material-type/${String(referenced.id)}`,
      );
      expect(byId.status).toBe(200);
    });

    test("lists soft-deleted types only with hidden=true", async () => {
      const type = await createType(app);
      await createMaterial(app, type.id);
      expect(listOf(await request(app).get("/api/material-type"))).toHaveLength(
        1,
      );

      const deleted = await request(app).delete(
        `/api/material-type/${String(type.id)}`,
      );
      expect(deleted.status).toBe(200);
      expect(listOf(await request(app).get("/api/material-type"))).toHaveLength(
        0,
      );

      const hidden = await request(app).get("/api/material-type?hidden=true");
      expect(hidden.status).toBe(200);
      const hiddenList = listOf(hidden) as MaterialType[];
      expect(hiddenList).toHaveLength(1);
      expect(hiddenList[0]!.deleted_at).toBeTruthy();

      const bogus = await request(app).get("/api/material-type?hidden=bogus");
      expect(bogus.status).toBe(400);

      const unknownKey = await request(app).get("/api/material-type?foo=1");
      expect(unknownKey.status).toBe(400);
    });

    test("returns 404 when deleting a missing type", async () => {
      const res = await request(app).delete("/api/material-type/999");
      expect(res.status).toBe(404);
    });

    test("rejects an empty or blank required name with 400", async () => {
      for (const name of ["", "   "]) {
        const res = await request(app)
          .post("/api/material-type")
          .send({ name });
        expect(res.status).toBe(400);
      }
    });

    test("updates a type via PATCH", async () => {
      const created = await createType(app);
      const updated = await request(app)
        .patch(`/api/material-type/${String(created.id)}`)
        .send({ description: "hardwood" });
      expect(updated.status).toBe(200);
      expect(bodyOf(updated).description).toBe("hardwood");
    });

    test("rejects a PATCH with a name already used by another type, ignoring case", async () => {
      await createType(app, "Wood");
      await createType(app, "Metal");

      const res = await request(app)
        .patch("/api/material-type/1")
        .send({ name: "METAL" });
      expect(res.status).toBe(409);
    });

    test("returns 404 when patching a missing type", async () => {
      const res = await request(app)
        .patch("/api/material-type/999")
        .send({ name: "new" });
      expect(res.status).toBe(404);
    });

    test("keeps the name unchanged and still bumps updated_at on an empty PATCH", async () => {
      const created = await createType(app);
      const res = await request(app)
        .patch(`/api/material-type/${String(created.id)}`)
        .send({});
      expect(res.status).toBe(200);

      const row = bodyOf(res) as MaterialType;
      expect(row.name).toBe("Wood");
      expect(row.updated_at).toBeTruthy();
    });
  });

  describe("materials", () => {
    test("creates and lists materials belonging to a type", async () => {
      const type = await createType(app);
      const created = await createMaterial(app, type.id);
      expect(created.material_type_id).toBe(type.id);

      const list = await request(app).get("/api/material");
      expect(listOf(list)).toHaveLength(1);
    });

    test("rejects a material with a missing type with 404", async () => {
      const res = await request(app)
        .post("/api/material")
        .send({ name: "Oak", material_type_id: 999 });
      expect(res.status).toBe(404);
      expect(bodyOf(res).message).toBe("Item was not found");
    });

    test("rejects a material under a soft-deleted type with 409", async () => {
      const type = await createType(app);
      await createMaterial(app, type.id);
      await request(app).delete(`/api/material-type/${String(type.id)}`);

      const res = await request(app)
        .post("/api/material")
        .send({ name: "Birch", material_type_id: type.id });
      expect(res.status).toBe(409);
      expect(bodyOf(res).message).toBe("Referenced record is deleted");
    });

    test("enforces unique name per type and allows the same name in another type", async () => {
      const typeA = await createType(app, "Wood");
      const typeB = await createType(app, "Metal");
      await createMaterial(app, typeA.id, "Oak");

      const duplicate = await request(app)
        .post("/api/material")
        .send({ name: "Oak", material_type_id: typeA.id });
      expect(duplicate.status).toBe(409);

      const otherType = await createMaterial(app, typeB.id, "Oak");
      expect(otherType.id).toBeGreaterThan(0);
    });

    test("returns 404 for a missing material", async () => {
      const res = await request(app).get("/api/material/999");
      expect(res.status).toBe(404);
    });

    test("rejects an empty or blank required name with 400", async () => {
      const type = await createType(app);
      for (const name of ["", "   "]) {
        const res = await request(app)
          .post("/api/material")
          .send({ name, material_type_id: type.id });
        expect(res.status).toBe(400);
      }
    });

    test("rejects a duplicate name in another case with 409", async () => {
      const type = await createType(app);
      await createMaterial(app, type.id, "Oak");

      const res = await request(app)
        .post("/api/material")
        .send({ name: "OAK", material_type_id: type.id });
      expect(res.status).toBe(409);
    });

    test("renames a soft-deleted material and rejects other edits with 409", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      await createVariant(app, material.id);
      await request(app).delete(`/api/material/${String(material.id)}`);

      const byId = await request(app).get(
        `/api/material/${String(material.id)}`,
      );
      expect(byId.status).toBe(200);

      const renamed = await request(app)
        .patch(`/api/material/${String(material.id)}`)
        .send({ name: "new" });
      expect(renamed.status).toBe(200);
      expect(bodyOf(renamed).name).toBe("new");

      const rejected = await request(app)
        .patch(`/api/material/${String(material.id)}`)
        .send({ description: "late" });
      expect(rejected.status).toBe(409);
      expect(bodyOf(rejected).message).toBe("Item is deleted");
    });
  });

  describe("restoring", () => {
    test("restores a soft-deleted type and returns it to the list", async () => {
      const type = await createType(app);
      await createMaterial(app, type.id);
      await request(app).delete(`/api/material-type/${String(type.id)}`);

      const res = await request(app).post(
        `/api/material-type/restore/${String(type.id)}`,
      );
      expect(res.status).toBe(200);
      expect((bodyOf(res) as MaterialType).deleted_at).toBeNull();
      expect(listOf(await request(app).get("/api/material-type"))).toHaveLength(
        1,
      );
    });

    test("restoring an active row is idempotent", async () => {
      const type = await createType(app);

      const res = await request(app).post(
        `/api/material-type/restore/${String(type.id)}`,
      );
      expect(res.status).toBe(200);
      expect((bodyOf(res) as MaterialType).id).toBe(type.id);
    });

    test("restores a soft-deleted material under a soft-deleted type", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      const variant = await createVariant(app, material.id);
      await request(app).delete(`/api/material-type/${String(type.id)}`);
      await request(app).delete(`/api/material/${String(material.id)}`);

      const res = await request(app).post(
        `/api/material/restore/${String(material.id)}`,
      );
      expect(res.status).toBe(200);
      expect(listOf(await request(app).get("/api/material"))).toHaveLength(1);
      expect(
        listOf(await request(app).get("/api/material-variant")),
      ).toHaveLength(1);
      expect(variant.id).toBeGreaterThan(0);
    });

    test("restores a soft-deleted variant and leaves its supplies alone", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      const variant = await createVariant(app, material.id);
      const supply = (
        (
          await request(app)
            .post("/api/supply")
            .send(
              supplyBatchBody({
                quantity: 5,
                purchase_price: 100,
                material_variant_id: variant.id,
              }),
            )
        ).body as Row[]
      )[0]!;
      await request(app).delete(`/api/material-variant/${String(variant.id)}`);

      const res = await request(app).post(
        `/api/material-variant/restore/${String(variant.id)}`,
      );
      expect(res.status).toBe(200);
      expect(
        listOf(await request(app).get("/api/material-variant")),
      ).toHaveLength(1);

      const supplies = listOf(await request(app).get("/api/supply"));
      expect(supplies).toHaveLength(1);
      expect(supplies[0]!.id).toBe(supply.id);
      expect(supplies[0]!.quantity).toBe(5);
    });

    test("keeps a hidden variant's name reserved and still restores it", async () => {
      const type = await createType(app, "Wood");
      const material = await createMaterial(app, type.id, "Oak");
      const variant = await createVariant(app, material.id, "Oak plank");
      await request(app)
        .post("/api/supply")
        .send(
          supplyBatchBody({
            quantity: 5,
            purchase_price: 100,
            material_variant_id: variant.id,
          }),
        );
      await request(app).delete(`/api/material-variant/${String(variant.id)}`);

      const reserved = await request(app)
        .post("/api/material-variant")
        .send({ name: "oak PLANK", unit: "pieces", material_id: material.id });
      expect(reserved.status).toBe(409);
      expect(bodyOf(reserved).message).toBe(
        "Name is reserved by a hidden record",
      );

      const restored = await request(app).post(
        `/api/material-variant/restore/${String(variant.id)}`,
      );
      expect(restored.status).toBe(200);
      expect((bodyOf(restored) as MaterialVariant).name).toBe("Oak plank");
    });

    test("rejects reusing a soft-deleted material's name", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id, "Oak");
      await createVariant(app, material.id);
      await request(app).delete(`/api/material/${String(material.id)}`);

      const res = await request(app)
        .post("/api/material")
        .send({ name: "oak", material_type_id: type.id });
      expect(res.status).toBe(409);
      expect(bodyOf(res).message).toBe("Name is reserved by a hidden record");
      expect(listOf(await request(app).get("/api/material"))).toHaveLength(0);
    });

    test("returns 404 when restoring a missing or hard-deleted row", async () => {
      const type = await createType(app, "Plastic");
      await request(app).delete(`/api/material-type/${String(type.id)}`);

      const hardDeleted = await request(app).post(
        `/api/material-type/restore/${String(type.id)}`,
      );
      expect(hardDeleted.status).toBe(404);

      const missing = await request(app).post("/api/material/restore/999");
      expect(missing.status).toBe(404);
    });
  });

  describe("material variants", () => {
    test("creates and lists variants of a material", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      const created = await createVariant(app, material.id);
      expect(created.unit).toBe("pieces");

      const list = await request(app).get("/api/material-variant");
      expect(listOf(list)).toHaveLength(1);
    });

    test("rejects an invalid unit with 400", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      const res = await request(app)
        .post("/api/material-variant")
        .send({ name: "Oak plank", unit: "gallons", material_id: material.id });
      expect(res.status).toBe(400);
    });

    test("enforces unique variant name per material", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      await createVariant(app, material.id, "Oak plank");

      const duplicate = await request(app)
        .post("/api/material-variant")
        .send({ name: "Oak plank", unit: "pieces", material_id: material.id });
      expect(duplicate.status).toBe(409);
    });

    test("rejects a variant with a missing material with 404", async () => {
      const res = await request(app)
        .post("/api/material-variant")
        .send({ name: "Oak plank", unit: "pieces", material_id: 0 });
      expect(res.status).toBe(404);
      expect(bodyOf(res).message).toBe("Item was not found");
    });

    test("rejects a variant under a soft-deleted material with 409", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      await createVariant(app, material.id);
      await request(app).delete(`/api/material/${String(material.id)}`);

      const res = await request(app).post("/api/material-variant").send({
        name: "Birch plank",
        unit: "pieces",
        material_id: material.id,
      });
      expect(res.status).toBe(409);
      expect(bodyOf(res).message).toBe("Referenced record is deleted");
    });

    test("allows unit change while the variant is unused", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      const variant = await createVariant(app, material.id);

      const updated = await request(app)
        .patch(`/api/material-variant/${String(variant.id)}`)
        .send({ unit: "meters" });
      expect(updated.status).toBe(200);
      expect(bodyOf(updated).unit).toBe("meters");
    });

    test("rejects an empty or blank required name with 400", async () => {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      for (const name of ["", "   "]) {
        const res = await request(app)
          .post("/api/material-variant")
          .send({ name, unit: "pieces", material_id: material.id });
        expect(res.status).toBe(400);
      }
    });
  });

  describe("variant photos", () => {
    const bytes = Buffer.from("image bytes");

    function upload(id: number, contentType = "image/png", body = bytes) {
      return request(app)
        .put(`/api/material-variant/photo/${String(id)}`)
        .set("Content-Type", contentType)
        .send(body);
    }

    async function seedVariant() {
      const type = await createType(app);
      const material = await createMaterial(app, type.id);
      return createVariant(app, material.id);
    }

    test("uploads, serves and removes a photo", async () => {
      const variant = await seedVariant();
      const before = await request(app).get(
        `/api/material-variant/${String(variant.id)}`,
      );
      expect(bodyOf(before).has_photo).toBe(false);

      const put = await upload(variant.id);
      expect(put.status).toBe(200);
      expect(put.body).toEqual({ has_photo: true });

      const list = listOf(await request(app).get("/api/material-variant"));
      expect(list.find((row) => row.id === variant.id)?.has_photo).toBe(true);

      const get = await request(app).get(
        `/api/material-variant/photo/${String(variant.id)}`,
      );
      expect(get.status).toBe(200);
      expect(get.type).toBe("image/png");
      expect(get.body).toEqual(bytes);

      const remove = await request(app).delete(
        `/api/material-variant/photo/${String(variant.id)}`,
      );
      expect(remove.status).toBe(200);
      expect(remove.body).toEqual({ has_photo: false });

      const missing = await request(app).get(
        `/api/material-variant/photo/${String(variant.id)}`,
      );
      expect(missing.status).toBe(404);
      expect(bodyOf(missing).message).toBe("Item was not found");
    });

    test("replacing a photo leaves only the new file", async () => {
      const variant = await seedVariant();
      expect((await upload(variant.id, "image/jpeg")).status).toBe(200);
      expect((await upload(variant.id, "image/webp")).status).toBe(200);

      const files = readdirSync(getPhotosPath());
      expect(files).toHaveLength(1);
      expect(files[0]).toMatch(/\.webp$/u);
    });

    test("a hidden variant still allows photo changes", async () => {
      const variant = await seedVariant();
      const supply = await request(app)
        .post("/api/supply")
        .send({
          items: [
            { material_variant_id: variant.id, quantity: 1, purchase_price: 0 },
          ],
        });
      expect(supply.status).toBe(200);

      const deletion = await request(app).delete(
        `/api/material-variant/${String(variant.id)}`,
      );
      expect(deletion.status).toBe(200);

      expect((await upload(variant.id)).status).toBe(200);
      const get = await request(app).get(
        `/api/material-variant/photo/${String(variant.id)}`,
      );
      expect(get.status).toBe(200);
      expect(get.body).toEqual(bytes);
      expect(
        (
          await request(app).delete(
            `/api/material-variant/photo/${String(variant.id)}`,
          )
        ).status,
      ).toBe(200);
    });

    test("hard delete removes the photo file", async () => {
      const variant = await seedVariant();
      expect((await upload(variant.id)).status).toBe(200);
      expect(readdirSync(getPhotosPath())).toHaveLength(1);

      const deletion = await request(app).delete(
        `/api/material-variant/${String(variant.id)}`,
      );
      expect(deletion.status).toBe(200);
      expect(readdirSync(getPhotosPath())).toHaveLength(0);
    });
  });
});
