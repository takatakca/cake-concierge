import { describe, expect, test } from "bun:test";
import { canVendorManuallyUpdateDelivery } from "../src/lib/vendor-delivery-policy";

describe("Vendor courier actions are test-only", () => {
  test("permits manual simulation for an explicitly test-mode delivery", () => {
    expect(canVendorManuallyUpdateDelivery({ provider: "test", is_test: true, status: "delivery_pending" })).toBe(true);
    expect(canVendorManuallyUpdateDelivery({ provider: "test", is_test: true, status: "courier_assigned" })).toBe(true);
  });
  test("does not let a vendor forge real courier milestones", () => {
    expect(canVendorManuallyUpdateDelivery({ provider: "uber_direct", is_test: false, status: "picked_up" })).toBe(false);
    expect(canVendorManuallyUpdateDelivery({ provider: "uber_direct", is_test: true, status: "picked_up" })).toBe(false);
    expect(canVendorManuallyUpdateDelivery({ provider: "test", is_test: false, status: "picked_up" })).toBe(false);
  });
  test("fails closed on missing or incomplete delivery records", () => {
    expect(canVendorManuallyUpdateDelivery(null)).toBe(false);
    expect(canVendorManuallyUpdateDelivery(undefined)).toBe(false);
    expect(canVendorManuallyUpdateDelivery({ provider: null, is_test: null, status: null })).toBe(false);
  });
  test("never reopens terminal delivery statuses", () => {
    for (const status of ["delivered", "cancelled", "returned"]) {
      expect(canVendorManuallyUpdateDelivery({ provider: "test", is_test: true, status })).toBe(false);
    }
  });
});
