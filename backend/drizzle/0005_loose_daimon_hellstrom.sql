PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_material_variants` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`name` text NOT NULL,
	`unit` text NOT NULL,
	`material_id` integer NOT NULL,
	`photo_file` text,
	`photo_content_type` text,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "material_variants_photo_pair" CHECK(("__new_material_variants"."photo_file" IS NULL AND "__new_material_variants"."photo_content_type" IS NULL) OR ("__new_material_variants"."photo_file" IS NOT NULL AND "__new_material_variants"."photo_content_type" IS NOT NULL))
);
--> statement-breakpoint
INSERT INTO `__new_material_variants`("id", "updated_at", "created_at", "deleted_at", "name", "unit", "material_id", "photo_file", "photo_content_type") SELECT "id", "updated_at", "created_at", "deleted_at", "name", "unit", "material_id", NULL, NULL FROM `material_variants`;--> statement-breakpoint
DROP TABLE `material_variants`;--> statement-breakpoint
ALTER TABLE `__new_material_variants` RENAME TO `material_variants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `material_variants_material_name_unique` ON `material_variants` (`material_id`,trim("name") COLLATE NOCASE);