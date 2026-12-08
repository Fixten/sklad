CREATE TABLE `product_item_status_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`product_item_id` integer NOT NULL,
	`status` text NOT NULL,
	`started_at` integer NOT NULL,
	`ended_at` integer,
	FOREIGN KEY (`product_item_id`) REFERENCES `product_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `product_item_status_history_open_unique` ON `product_item_status_history` (`product_item_id`) WHERE "product_item_status_history"."ended_at" is null;--> statement-breakpoint
CREATE TABLE `repair_details` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`status_history_id` integer NOT NULL,
	`notes` text,
	FOREIGN KEY (`status_history_id`) REFERENCES `product_item_status_history`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `repair_details_status_history_unique` ON `repair_details` (`status_history_id`);--> statement-breakpoint
CREATE TABLE `reserved_details` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`status_history_id` integer NOT NULL,
	`notes` text,
	FOREIGN KEY (`status_history_id`) REFERENCES `product_item_status_history`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reserved_details_status_history_unique` ON `reserved_details` (`status_history_id`);--> statement-breakpoint
CREATE TABLE `sold_details` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`status_history_id` integer NOT NULL,
	`sale_date` text,
	`sale_price` integer NOT NULL,
	`customer` text,
	`sales_channel` text,
	`notes` text,
	FOREIGN KEY (`status_history_id`) REFERENCES `product_item_status_history`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "sold_details_sale_price_non_negative" CHECK("sold_details"."sale_price" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sold_details_status_history_unique` ON `sold_details` (`status_history_id`);--> statement-breakpoint
CREATE TABLE `__new_product_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`updated_at` integer,
	`created_at` integer NOT NULL,
	`deleted_at` integer,
	`product_template_id` integer NOT NULL,
	`is_recorded_existing` integer DEFAULT false,
	`notes` text,
	`modifications` text,
	`actual_production_work_hours` integer DEFAULT 0 NOT NULL,
	`additional_cost` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`product_template_id`) REFERENCES `product_templates`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "product_items_production_hours_non_negative" CHECK("__new_product_items"."actual_production_work_hours" >= 0),
	CONSTRAINT "product_items_additional_cost_non_negative" CHECK("__new_product_items"."additional_cost" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_product_items`("id", "updated_at", "created_at", "deleted_at", "product_template_id", "is_recorded_existing", "notes", "modifications", "actual_production_work_hours", "additional_cost") SELECT "id", "updated_at", "created_at", "deleted_at", "product_template_id", false, "notes", "modifications", coalesce("actual_production_work_hours", 0), coalesce("additional_cost", 0) FROM `product_items`;--> statement-breakpoint
DROP TABLE `product_items`;--> statement-breakpoint
ALTER TABLE `__new_product_items` RENAME TO `product_items`;
