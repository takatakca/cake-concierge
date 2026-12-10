import { afterEach, expect, test } from "bun:test";
import { preferredLanguage, optionalStorageAllowed, setOptionalStorage } from "../src/lib/storefront-preferences";
import { readAnalyticsBuffer, track } from "../src/lib/analytics";

const original = Object.getOwnPropertyDescriptor(globalThis, "window");
afterEach(() => {
  if (original) Object.defineProperty(globalThis, "window", original);
  else Reflect.deleteProperty(globalThis, "window");
});

test("saved language precedes the first supported browser language", () => {
  expect(preferredLanguage("es", ["en-CA"])).toBe("es");
  expect(preferredLanguage("zz", ["de", "en-CA"])).toBe("en");
  expect(preferredLanguage(null, ["de"])).toBe("fr");
});

test("tracking requires opt-in and withdrawal clears optional data only", () => {
  const items = new Map([["cart", "keep"]]);
  const events: string[] = [];
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    },
    dispatchEvent: (event: Event) => { events.push(event.type); return true; },
  } });
  track("product_viewed");
  expect(optionalStorageAllowed()).toBe(false);
  expect(events).toEqual([]);
  expect(items.has("sucre:analytics")).toBe(false);
  setOptionalStorage(true);
  track("product_viewed");
  expect(readAnalyticsBuffer()).toHaveLength(1);
  items.set("sucre:recent", "[]");
  setOptionalStorage(false);
  track("product_viewed");
  expect(items.has("sucre:analytics")).toBe(false);
  expect(items.has("sucre:recent")).toBe(false);
  expect(items.get("cart")).toBe("keep");
  expect(events.filter((name) => name === "sucre:analytics")).toHaveLength(1);
});
