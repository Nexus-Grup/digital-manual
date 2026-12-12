// Builds "/path?a=1&b=2" skipping empty values. Pass undefined in overrides to remove a key.
export function withParams(
  path: string,
  current: Record<string, string | undefined>,
  overrides: Record<string, string | undefined> = {},
) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...current, ...overrides })) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}
