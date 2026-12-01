PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`work_hour_cost` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_settings`("id", "updated_at", "created_at", "deleted_at", "work_hour_cost") SELECT "id", "updated_at", "created_at", "deleted_at", "work_hour_cost" FROM `settings`;--> statement-breakpoint
DROP TABLE `settings`;--> statement-breakpoint
ALTER TABLE `__new_settings` RENAME TO `settings`;--> statement-breakpoint
PRAGMA foreign_keys=ON;