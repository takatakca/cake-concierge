function hashHex(key: string, seed: number): string {
  let hash = 2166136261 ^ seed;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function uuidFromKey(key: string): string {
  const a = hashHex(key, 1);
  const b = hashHex(key, 2);
  const c = hashHex(key, 3);
  const d = hashHex(key, 4);
  const e = `${hashHex(key, 5)}${hashHex(key, 6).slice(0, 4)}`;
  const variant = (8 + (Number.parseInt(d[0], 16) % 4)).toString(16);
  return `${a}-${b.slice(0, 4)}-4${c.slice(1, 4)}-${variant}${d.slice(1, 4)}-${e}`;
}