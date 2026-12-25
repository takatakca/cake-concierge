import { describe, expect, test } from "bun:test";
import { parseWooCommerceCsv } from "../scripts/woocommerce-csv.mjs";

describe("parseWooCommerceCsv", () => {
  test("handles BOM, CRLF, quoted commas and escaped quotes", () => {
    const rows = parseWooCommerceCsv('\uFEFFID,Name,Description\r\n1,"Gâteau, fraise","Il dit ""bonjour"""\r\n');
    expect(rows).toEqual([{ ID: "1", Name: "Gâteau, fraise", Description: 'Il dit "bonjour"' }]);
  });

  test("preserves line breaks inside quoted fields and trailing empty columns", () => {
    const rows = parseWooCommerceCsv('ID,Name,Description,SKU\n2,Cake,"line one\nline two",\n');
    expect(rows).toEqual([{ ID: "2", Name: "Cake", Description: "line one\nline two", SKU: "" }]);
  });

  test("skips blank lines and preserves an explicit empty trailing value", () => {
    const rows = parseWooCommerceCsv("ID,Name,SKU\n\n3,Cake,\n");
    expect(rows).toEqual([{ ID: "3", Name: "Cake", SKU: "" }]);
  });

  test("rejects truncated rows even after blank lines or a quoted field", () => {
    expect(() => parseWooCommerceCsv("ID,Name,SKU\n\n3,Cake\n")).toThrow("fewer values than the header");
    expect(() => parseWooCommerceCsv('ID,Name,SKU\r\n3,"Cake, vanilla"')).toThrow("fewer values than the header");
  });

  test("rejects malformed quoted fields", () => {
    expect(() => parseWooCommerceCsv('ID,Name\n1,"unfinished')).toThrow("unterminated quoted field");
    expect(() => parseWooCommerceCsv('ID,Name\n1,un"escaped')).toThrow("quote inside an unquoted field");
  });

  test("rejects non-delimiter characters after closing quotes", () => {
    expect(() => parseWooCommerceCsv('ID,Name\n1,"Cake"junk')).toThrow("unexpected characters after a closing quote");
    expect(() => parseWooCommerceCsv('ID,Name\n1,""junk')).toThrow("unexpected characters after a closing quote");
    expect(parseWooCommerceCsv('ID,Name\n1,"Cake"')).toEqual([{ ID: "1", Name: "Cake" }]);
    expect(parseWooCommerceCsv('ID,Name\n1,""')).toEqual([{ ID: "1", Name: "" }]);
  });

  test("rejects characters after a closing quote without rejecting valid empty fields", () => {
    expect(() => parseWooCommerceCsv('ID,Name\n1,"Cake"suffix')).toThrow("unexpected characters after a closing quote");
    expect(() => parseWooCommerceCsv('ID,Name\n1,""suffix')).toThrow("unexpected characters after a closing quote");
    expect(parseWooCommerceCsv('ID,Name,SKU\r\n1,"",ABC\r\n2,"Cake",DEF\r\n')).toEqual([
      { ID: "1", Name: "", SKU: "ABC" },
      { ID: "2", Name: "Cake", SKU: "DEF" },
    ]);
  });

  test("rejects empty and ambiguous headers", () => {
    expect(() => parseWooCommerceCsv("\n")).toThrow("CSV is empty");
    expect(() => parseWooCommerceCsv("ID,,Name\n1,x,y")).toThrow("empty column header");
    expect(() => parseWooCommerceCsv("ID,Name,Name\n1,x,y")).toThrow("duplicate column headers");
  });

  test("rejects rows with excess non-empty values", () => {
    expect(() => parseWooCommerceCsv("ID,Name\n1,Cake,unexpected")).toThrow("more values than the header");
  });
});
