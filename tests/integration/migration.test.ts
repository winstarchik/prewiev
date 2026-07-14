import fs from "node:fs";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const database = new PGlite();

beforeAll(async () => {
  const migrationPath = path.join(
    process.cwd(),
    "prisma",
    "migrations",
    "20260715000000_init",
    "migration.sql",
  );
  await database.exec(fs.readFileSync(migrationPath, "utf8"));
});

afterAll(async () => {
  await database.close();
});

describe("initial PostgreSQL migration", () => {
  it("creates the required commerce tables", async () => {
    const result = await database.query<{ table_name: string }>(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
    `);
    const tables = new Set(result.rows.map((row) => row.table_name));

    for (const required of [
      "Product",
      "InventoryReservation",
      "Order",
      "OrderItem",
      "Payment",
      "WebhookEvent",
      "CourseSession",
      "AuditLog",
    ]) {
      expect(tables.has(required)).toBe(true);
    }
  });

  it("installs inventory, money and seat constraints", async () => {
    const result = await database.query<{ conname: string }>(`
      SELECT conname FROM pg_constraint
      WHERE conname IN (
        'Inventory_non_negative',
        'Order_amounts_valid',
        'OrderItem_amounts_valid',
        'CourseSession_seats_valid'
      )
    `);
    const names = result.rows.map((row) => row.conname).sort();

    expect(names).toEqual([
      "CourseSession_seats_valid",
      "Inventory_non_negative",
      "OrderItem_amounts_valid",
      "Order_amounts_valid",
    ]);
  });
});
