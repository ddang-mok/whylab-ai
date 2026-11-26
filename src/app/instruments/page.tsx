import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import { SafetyPrerequisite } from "@/components/safety-prerequisite";
import Link from "next/link";
import { instruments } from "@/lib/registry";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0004")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0012")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0013")}</LocaleText>
      </p>
      <SafetyPrerequisite />
      <div className="grid two">
        <LocaleText>
          {instruments.map((x, i) => (
            <Link
              className="card equipment"
              key={x.id}
              href={`/instruments/${x.id}`}
            >
              <div className="equipment-display">
                <span>
                  0<LocaleText>{i + 1}</LocaleText>{" "}
                  <LocaleText>{canonical("qa0005")}</LocaleText>{" "}
                </span>
                <strong>
                  <LocaleText>
                    {["V · A", "V / t", "V · A · Ω", "A · f"][i]}
                  </LocaleText>
                </strong>
                <span>
                  <LocaleText>{canonical("qa0006")}</LocaleText>
                </span>
              </div>
              <h2>
                <LocaleText>{x.name}</LocaleText>
              </h2>
              <p>
                <LocaleText>{x.principle}</LocaleText>
              </p>
              <span className="text-link">
                <LocaleText>{canonical("m0014")}</LocaleText>
              </span>
            </Link>
          ))}
        </LocaleText>
      </div>
    </>
  );
}
