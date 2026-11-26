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
        <LocaleText>{canonical("u_today")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("u_intro")}</LocaleText>
      </p>
      <Dashboard />
    </>
  );
}
