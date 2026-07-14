import { describe, expect, it } from "vitest";

import { FREE_DELIVERY_THRESHOLD_MINOR, quoteDelivery } from "@/domain/delivery";
import {
  availableUnits,
  consumeReservation,
  releaseInventory,
  reserveInventory,
} from "@/domain/inventory";
import { money } from "@/domain/money";
import { transitionOrder } from "@/domain/order-state";

describe("inventory reservations", () => {
  it("reserves, releases, and consumes with optimistic versions", () => {
    const initial = { onHand: 5, reserved: 0, version: 4 };
    const reserved = reserveInventory(initial, 3, 4);
    expect(availableUnits(reserved)).toBe(2);
    expect(releaseInventory(reserved, 1, 5)).toEqual({ onHand: 5, reserved: 2, version: 6 });
    expect(consumeReservation(reserved, 2, 5)).toEqual({ onHand: 3, reserved: 1, version: 6 });
  });

  it("prevents overselling and stale concurrent writes", () => {
    const snapshot = { onHand: 1, reserved: 0, version: 1 };
    expect(() => reserveInventory(snapshot, 2, 1)).toThrow("INSUFFICIENT_STOCK");
    expect(() => reserveInventory(snapshot, 1, 0)).toThrow("INVENTORY_VERSION_CONFLICT");
  });
});

describe("order states and delivery", () => {
  it("permits only explicit order transitions", () => {
    expect(transitionOrder("PENDING_PAYMENT", "PAID")).toBe("PAID");
    expect(() => transitionOrder("PENDING_PAYMENT", "SHIPPED")).toThrow(
      "ORDER_TRANSITION_NOT_ALLOWED",
    );
  });

  it("uses the confirmed free-delivery threshold and refuses unknown rates", () => {
    const config = { NOVA_POSHTA: { enabled: true, rateMinor: 8_000 } } as const;
    expect(quoteDelivery("NOVA_POSHTA", money(FREE_DELIVERY_THRESHOLD_MINOR), config)).toEqual(
      money(0),
    );
    expect(quoteDelivery("NOVA_POSHTA", money(199_999), config)).toEqual(money(8_000));
    expect(() =>
      quoteDelivery("COURIER", money(100_000), { COURIER: { enabled: true, rateMinor: null } }),
    ).toThrow("DELIVERY_RATE_NEEDS_REVIEW");
  });
});

