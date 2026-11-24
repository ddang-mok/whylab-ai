import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import { Dashboard } from "@/components/dashboard";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0001")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0001")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0002")}</LocaleText>
      </p>
      <Dashboard />
    </>
  );
}
