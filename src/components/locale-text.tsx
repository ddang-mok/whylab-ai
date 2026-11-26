"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { useLocale, useFormatter } from "next-intl";
import { translate } from "@/lib/i18n/translate";
import { supportedLocale } from "@/lib/i18n/locale";
/** Text-only React leaves: no DOM rewriting and no effects or post-hydration translation. */
export function LocaleText({
  children,
  verbatim = false,
}: {
  children: ReactNode;
  verbatim?: boolean;
}) {
  const selected = useLocale();
  const locale = supportedLocale(selected) ? selected : "ko";
  const format = useFormatter();
  if (verbatim) return <>{children}</>;
  return (
    <>
      {Children.map(children, (child) =>
        typeof child === "string"
          ? translate(child, locale)
          : typeof child === "number"
            ? format.number(child, {
                maximumSignificantDigits: 21,
              })
            : child,
      )}
    </>
  );
}
export function LocaleAttributes({ children }: { children: ReactNode }) {
  const selected = useLocale();
  const locale = supportedLocale(selected) ? selected : "ko";
  if (!isValidElement(children)) return <>{children}</>;
  const element = children as ReactElement<Record<string, unknown>>;
  const props: Record<string, unknown> = {};
  for (const name of [
    "aria-label",
    "aria-description",
    "placeholder",
    "title",
    "alt",
    "label",
  ])
    if (typeof element.props[name] === "string")
      props[name] = translate(element.props[name] as string, locale);
  return cloneElement(element, props);
}
