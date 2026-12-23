export interface Sort {
  key: string;
  down: boolean;
}
export const sortRows = <T>(
  rows: T[],
  by: ((row: T) => string | number) | undefined,
  down = false,
  language?: string,
) => {
  if (!by) return rows;
  return rows.toSorted((a, b) => {
    const x = by(a),
      y = by(b);
    const order =
      typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), language, { numeric: true });
    return down ? -order : order;
  });
};

/** Anchor by key so a filter or sort between clicks cannot select unrelated rows. */
export const selectRange = <K>(keys: K[], selected: ReadonlySet<K>, key: K, anchor?: K) => {
  const next = new Set(selected);
  const end = keys.indexOf(key);
  if (end < 0) return next;
  const start = anchor === undefined ? -1 : keys.indexOf(anchor);
  const from = start < 0 ? end : start;
  const on = !selected.has(key);
  for (const value of keys.slice(Math.min(from, end), Math.max(from, end) + 1)) {
    if (on) next.add(value);
    else next.delete(value);
  }
  return next;
};
