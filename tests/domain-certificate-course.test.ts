import { describe, expect, it } from "vitest";
import { availableCourseSeats, confirmCourseSeats, reserveCourseSeats } from "@/domain/course";
import { redeemGiftCertificate } from "@/domain/gift-certificate";

describe("course capacity", () => {
  it("prevents overselling and confirms only reserved seats", () => {
    const initial = { capacity: 3, reserved: 0, sold: 1, version: 1 };
    const reserved = reserveCourseSeats(initial, 2, 1);
    expect(availableCourseSeats(reserved)).toBe(0);
    expect(() => reserveCourseSeats(reserved, 1, 2)).toThrow("COURSE_SOLD_OUT");
    expect(confirmCourseSeats(reserved, 2, 2)).toEqual({ capacity: 3, reserved: 0, sold: 3, version: 3 });
  });
});

describe("gift certificate redemption", () => {
  const active = { balanceMinor: 100_000, currency: "UAH" as const, expiresAt: new Date("2030-01-01"), partialUseAllowed: false, status: "ACTIVE" as const, version: 1 };
  it("honors expiry, balance, partial-use policy, and optimistic version", () => {
    expect(() => redeemGiftCertificate(active, 50_000, new Date("2029-01-01"), 1)).toThrow("CERTIFICATE_PARTIAL_USE_NOT_ALLOWED");
    expect(redeemGiftCertificate(active, 100_000, new Date("2029-01-01"), 1)).toMatchObject({ balanceMinor: 0, status: "REDEEMED", version: 2 });
    expect(() => redeemGiftCertificate(active, 100_000, new Date("2030-01-01"), 1)).toThrow("CERTIFICATE_EXPIRED");
  });
});
