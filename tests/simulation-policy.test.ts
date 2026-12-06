import { describe, expect, test } from "bun:test";
import { assertSimulationAllowed } from "../src/lib/simulation-policy";

describe("LIVE-only fulfillment safety", () => {
  test("rejects synthetic courier quotes by default", () => {
    expect(() => assertSimulationAllowed(undefined, "development")).toThrow();
    expect(() => assertSimulationAllowed("false", "development")).toThrow();
  });
  test("rejects simulated quotes and dispatches on a production runtime even with opt-in", () => {
    expect(() => assertSimulationAllowed("true", "production")).toThrow();
    expect(() => assertSimulationAllowed("false", "production")).toThrow();
    expect(() => assertSimulationAllowed("true", undefined)).toThrow();
    expect(() => assertSimulationAllowed("true", "staging")).toThrow();
  });
  test("permits an explicitly opted-in isolated development preview only", () => {
    expect(() => assertSimulationAllowed("true", "development")).not.toThrow();
    expect(() => assertSimulationAllowed("true", "test")).not.toThrow();
  });
  test("does not accept alternate truthy values for test opt-in", () => {
    for (const value of ["1", "TRUE", "yes", "", "enabled"]) {
      expect(() => assertSimulationAllowed(value, "test")).toThrow();
    }
  });
});
