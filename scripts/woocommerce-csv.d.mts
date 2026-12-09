export type WooCommerceCsvRow = Record<string, string>;
export function parseWooCommerceCsv(input: string): WooCommerceCsvRow[];
