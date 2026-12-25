/**
 * Strict parser for WooCommerce's exported CSV format.
 * Supports UTF-8 BOM, CRLF, quoted commas and escaped double quotes.
 */

/** @typedef {Record<string, string>} WooCommerceCsvRow */

/**
 * @param {string} input
 * @returns {WooCommerceCsvRow[]}
 */
export function parseWooCommerceCsv(input) {
  const source = input.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
        closedQuote = true;
      } else {
        field += char;
      }
      continue;
    }

    if (closedQuote && char !== "," && char !== "\n" && char !== "\r") {
      throw new Error("CSV contains unexpected characters after a closing quote");
    }

    if (char === '"') {
      if (field.length > 0) throw new Error("CSV contains a quote inside an unquoted field");
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
      closedQuote = false;
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      field = "";
      closedQuote = false;
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error("CSV has an unterminated quoted field");
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  if (rows.length === 0) throw new Error("CSV is empty");

  const headers = rows.shift().map((header) => header.trim());
  if (headers.some((header) => header.length === 0)) {
    throw new Error("CSV contains an empty column header");
  }
  if (new Set(headers).size !== headers.length) {
    throw new Error("CSV contains duplicate column headers");
  }

  return rows.map((values, index) => {
    if (values.length < headers.length) {
      throw new Error(`CSV row ${index + 2} has fewer values than the header`);
    }
    if (values.length > headers.length && values.slice(headers.length).some((value) => value !== "")) {
      throw new Error(`CSV row ${index + 2} has more values than the header`);
    }
    return Object.fromEntries(headers.map((header, column) => [header, values[column] ?? ""]));
  });
}
