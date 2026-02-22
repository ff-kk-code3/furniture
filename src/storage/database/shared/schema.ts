import { pgTable, index, serial, text, numeric, integer, timestamp, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { relations } from "drizzle-orm"



export const products = pgTable("products", {
	id: serial().primaryKey().notNull(),
	model: text().notNull(),
	size: text(),
	price: numeric({ precision: 10, scale:  2 }).notNull(),
	material: text(),
	quantity: integer().default(0).notNull(),
	remark: text(),
	imageUrl: text("image_url"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("products_model_idx").using("btree", table.model.asc().nullsLast().op("text_ops")),
]);

export const tags = pgTable("tags", {
	id: serial().primaryKey().notNull(),
	name: text().notNull().unique(),
	color: text().notNull().default('#3B82F6'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
});

export const productTags = pgTable("product_tags", {
	productId: integer("product_id").notNull().references(() => products.id, { onDelete: 'cascade' }),
	tagId: integer("tag_id").notNull().references(() => tags.id, { onDelete: 'cascade' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	primaryKey({ columns: [table.productId, table.tagId] })
]);

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});
