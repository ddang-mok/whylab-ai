export const locales = ["ko", "en"] as const;
export type Locale = (typeof locales)[number];
export const LOCALE_COOKIE = "whylab_locale";
export const LOCALE_STORAGE_KEY = "whylab.locale.v1";
export function supportedLocale(value: unknown): value is Locale {
  return value === "ko" || value === "en";
}
export function resolveLocale(saved: unknown, acceptLanguage = ""): Locale {
  if (supportedLocale(saved)) return saved;
  const candidates = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag, ...parameters] = part.trim().split(";");
      const quality = parameters.find((p) => p.trim().startsWith("q="));
      return {
        tag: tag.toLowerCase().split("-")[0],
        q: quality ? Number(quality.trim().slice(2)) : 1,
        index,
      };
    })
    .filter((c) => Number.isFinite(c.q) && c.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  return (
    (candidates.find((c) => supportedLocale(c.tag))?.tag as Locale) || "ko"
  );
}
