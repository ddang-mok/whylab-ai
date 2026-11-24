import ko from "./messages/ko.json" with { type: "json" };
import en from "./messages/en.json" with { type: "json" };
import type { Locale } from "./locale";
const bySource = new Map(Object.entries(ko).map(([id, value]) => [value, id]));
const escaped = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const patterns = Object.entries(ko)
  .filter(([, v]) => /\{p\d+\}/.test(v))
  .map(([id, source]) => {
    const names = Array.from(source.matchAll(/\{(p\d+)\}/g), (m) => m[1]);
    const pieces = source.split(/\{p\d+\}/g);
    return {
      id,
      names,
      weight: pieces.join("").length,
      pattern: new RegExp("^" + pieces.map(escaped).join("([\\s\\S]*?)") + "$"),
    };
  })
  .sort((a, b) => b.weight - a.weight);
const sourcePattern = new RegExp(
  [...bySource.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escaped)
    .join("|"),
  "g",
);
export function message(
  id: string,
  locale: Locale,
  values: Record<string, unknown> = {},
): string {
  const catalog: Record<string, string> = locale === "en" ? en : ko;
  const template = catalog[id];
  if (template === undefined)
    throw new Error(`MISSING_TRANSLATION:${locale}:${id}`);
  return template.replace(/\{(p\d+)\}/g, (_, key) =>
    String(values[key] ?? `{${key}}`),
  );
}
/** Localize canonical library messages at the view boundary, never scientific values or data identifiers. */
export function translate(value: string, locale: Locale, depth = 0): string {
  if (locale === "ko" || depth > 4 || !/[가-힣]/.test(value)) return value;
  const id = bySource.get(value);
  if (id) return message(id, locale);
  for (const entry of patterns) {
    const match = entry.pattern.exec(value);
    if (match) {
      const values = Object.fromEntries(
        entry.names.map((name, i) => [
          name,
          translate(match[i + 1], locale, depth + 1),
        ]),
      );
      return message(entry.id, locale, values);
    }
  }
  return value.replace(sourcePattern, (source) =>
    message(bySource.get(source)!, locale),
  );
}
export function translateRecord<T>(value: T, locale: Locale): T {
  if (typeof value === "string") return translate(value, locale) as T;
  if (Array.isArray(value))
    return value.map((v) => translateRecord(v, locale)) as T;
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [
        key,
        translateRecord(v, locale),
      ]),
    ) as T;
  return value;
}
