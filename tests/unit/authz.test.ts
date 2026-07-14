import { describe, expect, it } from "vitest";

import { hasPermission, requirePermission } from "@/lib/authz";

describe("RBAC", () => {
  it("allows the owner to configure payments", () => {
    expect(hasPermission(["SUPER_ADMIN"], "payments:configure")).toBe(true);
  });

  it("allows an administrator to update price and stock", () => {
    expect(hasPermission(["ADMIN"], "catalog:write")).toBe(true);
    expect(hasPermission(["ADMIN"], "inventory:write")).toBe(true);
  });

  it("does not expose payment settings or role changes to an administrator", () => {
    expect(hasPermission(["ADMIN"], "payments:configure")).toBe(false);
    expect(hasPermission(["ADMIN"], "roles:write")).toBe(false);
  });

  it("rejects a customer attempting an admin mutation", () => {
    expect(() => requirePermission(["CUSTOMER"], "orders:write")).toThrow("FORBIDDEN");
  });
});
