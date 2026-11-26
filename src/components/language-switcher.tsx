"use client";

import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import { message } from "@/lib/i18n/translate";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "@/lib/i18n/locale";
export function LanguageSwitcher() {
  const locale = useLocale(),
    router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  function change(next: Locale) {
    if (next === locale) return;
    setError("");
    document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* Cookies retain preference even if local storage is unavailable. */
    }
    if (
      !document.cookie
        .split(";")
        .some((c) => c.trim() === `${LOCALE_COOKIE}=${next}`)
    ) {
      setError(message("g0002", locale === "en" ? "en" : "ko"));
      return;
    }
    startTransition(() => router.refresh());
  }
  return (
    <div className="language-choice">
      <LocaleAttributes>
        <div
          role="group"
          aria-label={message("g0001", locale === "en" ? "en" : "ko")}
        >
          <button
            type="button"
            lang="ko"
            aria-pressed={locale === "ko"}
            disabled={pending}
            onClick={() => change("ko")}
          >
            한국어
          </button>
          <span aria-hidden="true">|</span>
          <button
            type="button"
            lang="en"
            aria-pressed={locale === "en"}
            disabled={pending}
            onClick={() => change("en")}
          >
            English
          </button>
        </div>
      </LocaleAttributes>
      <LocaleText>
        {pending && (
          <span className="sr-only" role="status">
            <LocaleText>
              {message("g0003", locale === "en" ? "en" : "ko")}
            </LocaleText>
          </span>
        )}
      </LocaleText>
      <LocaleText>
        {error && (
          <span role="alert">
            <LocaleText>{error}</LocaleText>
          </span>
        )}
      </LocaleText>
    </div>
  );
}
