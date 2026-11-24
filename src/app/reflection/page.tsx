import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { Reflection } from "@/components/reflection";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0015")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0063")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0064")}</LocaleText>
      </p>
      <p>
        <Link className="button" href="/reflection/tutor">
          <LocaleText>{canonical("m0065")}</LocaleText>
        </Link>
      </p>
      <p className="actions">
        <Link className="text-link" href="/reports">
          <LocaleText>{canonical("r_next")}</LocaleText>
        </Link>
        <Link className="text-link" href="/lab/troubleshooting">
          <LocaleText>{canonical("r_trials")}</LocaleText>
        </Link>
      </p>
      <Reflection />
    </>
  );
}
