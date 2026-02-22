import { pgTable, serial, timestamp, text, integer, decimal } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { index } from "drizzle-orm/pg-core"

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    model: text("model").notNull(),
    size: text("size"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    material: text("material"),
    quantity: integer("quantity").notNull().default(0),
    remark: text("remark"),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index("products_model_idx").on(table.model),
  ]
)
