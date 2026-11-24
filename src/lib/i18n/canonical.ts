import messages from "./messages/ko.json" with { type: "json" };
/** Stable canonical messages keep existing domain contracts and stored records compatible. */
export function canonical(
  id: keyof typeof messages,
  values: Record<string, unknown> = {},
): string {
  return messages[id].replace(/\{(p\d+)\}/g, (_, key) =>
    String(values[key] ?? `{${key}}`),
  );
}
