import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),

  email: varchar("email", { length: 255 }).notNull().unique(),

  password: varchar("password", { length: 255 }).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),

    razorpayOrderId: varchar("razorpay_order_id", {
      length: 100,
    })
      .notNull()
      .unique(),

    razorpayPaymentId: varchar("razorpay_payment_id", {
      length: 100,
    }).unique(),

    productId: varchar("product_id", { length: 255 }).notNull(),

    productTitle: text("product_title").notNull(),

    productSlug: varchar("product_slug", { length: 255 }).notNull(),

    quantity: integer("quantity").notNull(),

    unitPricePaise: integer("unit_price_paise").notNull(),

    amountPaise: integer("amount_paise").notNull(),

    currency: varchar("currency", { length: 3 }).notNull().default("INR"),

    status: varchar("status", { length: 20 }).notNull().default("pending"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("orders_user_id_idx").on(table.userId)],
);
