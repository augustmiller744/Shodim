export type Query = Record<string, string | string[] | undefined>;
export type PreviewState = "loading" | "empty" | "error";

export function previewState(value: Query[string]): PreviewState | undefined {
  if (value === "loading" || value === "empty" || value === "error") return value;
}

export function withoutPreview(path: string, query: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (key === "state" || value === undefined) continue;
    if (Array.isArray(value)) value.forEach(item => params.append(key, item));
    else params.set(key, value);
  }
  return params.size ? `${path}?${params}` : path;
}
