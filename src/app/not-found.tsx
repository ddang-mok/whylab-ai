import Link from "next/link";
import { LocaleText } from "@/components/locale-text";
import { canonical } from "@/lib/i18n/canonical";
export default function NotFound() {
  return (
    <section className="card">
      <h1>
        <LocaleText>{canonical("g0010")}</LocaleText>
      </h1>
      <p>
        <LocaleText>{canonical("g0011")}</LocaleText>
      </p>
      <Link className="button" href="/dashboard">
        <LocaleText>{canonical("m0711")}</LocaleText>
      </Link>
    </section>
  );
}
