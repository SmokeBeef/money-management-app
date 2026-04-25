import { relations } from "drizzle-orm";
import {
    pgTable,
    pgEnum,
    text,
    timestamp,
    boolean,
    numeric,
    date,
    index,
    uniqueIndex,
} from "drizzle-orm/pg-core";
import { ulidPrimaryKeyType, ulidType, user } from "./auth.schema.ts";

// ============================================================
// ENUMS
// ============================================================

export const walletTypeEnum = pgEnum("wallet_type", [
    "cash",
    "bank",
    "e-wallet",
]);

export const transactionTypeEnum = pgEnum("transaction_type", [
    "income",
    "expense",
    "transfer",
]);

export const frequencyEnum = pgEnum("frequency", [
    "daily",
    "weekly",
    "monthly",
    "yearly",
]);

// ============================================================
// WALLETS
// e.g. BCA, GoPay, Cash, OVO
// ============================================================

export const wallets = pgTable(
    "wallets",
    {
        id: ulidPrimaryKeyType(),
        userId: ulidType("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        name: text("name").notNull(),
        type: walletTypeEnum("type").notNull(),
        balance: numeric("balance", { precision: 15, scale: 0 })
            .notNull()
            .default("0"),                  // IDR has no decimals
        isDefault: boolean("is_default").notNull().default(false),
        colorHex: text("color_hex"),
        icon: text("icon"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true })
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
        deletedAt: timestamp("deleted_at", { withTimezone: true }),
    },
    (table) => [
        index("wallets_user_id_idx").on(table.userId),
    ],
);

// ============================================================
// CATEGORIES
// Supports subcategories via parentId
// e.g. Makanan > Kopi, Transportasi > Bensin
// ============================================================

export const categories = pgTable(
    "categories",
    {
        id: ulidPrimaryKeyType(),
        userId: ulidType("user_id")
            .references(() => user.id, { onDelete: "cascade" }), // NULL = system category
        parentId: ulidType("parent_id"),              // self-ref, handled in relations
        name: text("name").notNull(),
        icon: text("icon"),
        colorHex: text("color_hex"),
        type: transactionTypeEnum("type").notNull(),
        isSystem: boolean("is_system").notNull().default(false),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        deletedAt: timestamp("deleted_at", { withTimezone: true }),
    },
    (table) => [
        index("categories_user_id_idx").on(table.userId),
        index("categories_parent_id_idx").on(table.parentId),
    ],
);

// ============================================================
// TRANSACTIONS
// ============================================================

export const transactions = pgTable(
    "transactions",
    {
        id: ulidPrimaryKeyType(),
        userId: ulidType("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        walletId: ulidType("wallet_id")
            .notNull()
            .references(() => wallets.id),
        categoryId: ulidType("category_id")
            .references(() => categories.id, { onDelete: "set null" }),
        type: transactionTypeEnum("type").notNull(),
        amount: numeric("amount", { precision: 15, scale: 0 }).notNull(),
        note: text("note"),
        transactionDate: date("transaction_date").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true })
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
        deletedAt: timestamp("deleted_at", { withTimezone: true }),
    },
    (table) => [
        index("tx_user_date_idx").on(table.userId, table.transactionDate),
        index("tx_wallet_id_idx").on(table.walletId),
        index("tx_category_id_idx").on(table.categoryId),
        index("tx_user_type_idx").on(table.userId, table.type),
    ],
);

// ============================================================
// BUDGETS
// Monthly spending cap per category
// e.g. Makanan: Rp 1.500.000/bulan
// ============================================================

export const budgets = pgTable(
    "budgets",
    {
        id: ulidPrimaryKeyType(),
        userId: ulidType("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        categoryId: ulidType("category_id")
            .notNull()
            .references(() => categories.id),
        amount: numeric("amount", { precision: 15, scale: 0 }).notNull(),
        month: text("month").notNull(),            // format: "2025-04" (YYYY-MM)
        isActive: boolean("is_active").notNull().default(true),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true })
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (table) => [
        uniqueIndex("budgets_user_category_month_uidx").on(
            table.userId,
            table.categoryId,
            table.month,
        ),
        index("budgets_user_id_idx").on(table.userId),
    ],
);

// ============================================================
// RECURRING TRANSACTIONS
// e.g. Gaji tiap tanggal 25, Netflix tiap bulan
// ============================================================

export const recurringTransactions = pgTable(
    "recurring_transactions",
    {
        id: ulidPrimaryKeyType(),
        userId: ulidType("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        walletId: ulidType("wallet_id")
            .notNull()
            .references(() => wallets.id),
        categoryId: ulidType("category_id")
            .references(() => categories.id, { onDelete: "set null" }),
        type: transactionTypeEnum("type").notNull(),
        amount: numeric("amount", { precision: 15, scale: 0 }).notNull(),
        note: text("note"),
        frequency: frequencyEnum("frequency").notNull(),
        startDate: date("start_date").notNull(),
        endDate: date("end_date"),               // NULL = no end date
        nextOccurrence: date("next_occurrence").notNull(),
        isActive: boolean("is_active").notNull().default(true),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true })
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (table) => [
        index("recurring_user_id_idx").on(table.userId),
        index("recurring_next_occurrence_idx").on(table.nextOccurrence),
    ],
);

// ============================================================
// RELATIONS
// ============================================================

export const userMoneyRelations = relations(user, ({ many }) => ({
    wallets: many(wallets),
    categories: many(categories),
    transactions: many(transactions),
    budgets: many(budgets),
    recurringTransactions: many(recurringTransactions),
}));

export const walletsRelations = relations(wallets, ({ one, many }) => ({
    user: one(user, {
        fields: [wallets.userId],
        references: [user.id],
    }),
    transactions: many(transactions),
    recurringTransactions: many(recurringTransactions),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
    user: one(user, {
        fields: [categories.userId],
        references: [user.id],
    }),
    parent: one(categories, {
        fields: [categories.parentId],
        references: [categories.id],
        relationName: "subcategories",
    }),
    subcategories: many(categories, { relationName: "subcategories" }),
    transactions: many(transactions),
    budgets: many(budgets),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
    user: one(user, {
        fields: [transactions.userId],
        references: [user.id],
    }),
    wallet: one(wallets, {
        fields: [transactions.walletId],
        references: [wallets.id],
    }),
    category: one(categories, {
        fields: [transactions.categoryId],
        references: [categories.id],
    }),
}));

export const budgetsRelations = relations(budgets, ({ one }) => ({
    user: one(user, {
        fields: [budgets.userId],
        references: [user.id],
    }),
    category: one(categories, {
        fields: [budgets.categoryId],
        references: [categories.id],
    }),
}));

export const recurringTransactionsRelations = relations(recurringTransactions, ({ one }) => ({
    user: one(user, {
        fields: [recurringTransactions.userId],
        references: [user.id],
    }),
    wallet: one(wallets, {
        fields: [recurringTransactions.walletId],
        references: [wallets.id],
    }),
    category: one(categories, {
        fields: [recurringTransactions.categoryId],
        references: [categories.id],
    }),
}));