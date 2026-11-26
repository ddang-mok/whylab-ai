import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { SafetyAcademy } from "@/components/safety-academy";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0016")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0066")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0067")}</LocaleText>
      </p>
      <div className="actions safety-path-links">
        <Link className="text-link" href="/safety/instruments">
          <LocaleText>{canonical("m0068")}</LocaleText>
        </Link>
        <Link className="text-link" href="/safety/prelab">
          <LocaleText>{canonical("m0069")}</LocaleText>
        </Link>
      </div>
      <SafetyAcademy />
    </>
  );
}
