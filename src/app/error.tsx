"use client";
import Link from "next/link";
import { LocaleText } from "@/components/locale-text";
import { canonical } from "@/lib/i18n/canonical";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="card" role="alert">
      <h1>
        <LocaleText>{canonical("g0012")}</LocaleText>
      </h1>
      <p>
        <LocaleText>{canonical("g0013")}</LocaleText>
      </p>
      <div className="actions">
        <button className="button" onClick={() => reset()}>
          <LocaleText>{canonical("g0014")}</LocaleText>
        </button>
        <Link className="text-link" href="/dashboard">
          <LocaleText>{canonical("m0711")}</LocaleText>
        </Link>
      </div>
    </section>
  );
}
