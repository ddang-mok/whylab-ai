import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { experiments } from "@/lib/experiments/types";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0007")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0015")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0016")}</LocaleText>
      </p>
      <p>
        <Link className="text-link" href="/lab/troubleshooting">
          <LocaleText>{canonical("m0017")}</LocaleText>
        </Link>
      </p>
      <div className="grid two">
        <LocaleText>
          {experiments.map((e) => (
            <Link className="card" href={`/lab/experiments/${e.id}`} key={e.id}>
              <span className="eyebrow">
                <LocaleText>{canonical("qa0008")}</LocaleText>
              </span>
              <h2>
                <LocaleText>{e.title}</LocaleText>
              </h2>
              <p>
                <LocaleText>{e.equipment}</LocaleText>
              </p>
              <p>
                <LocaleText>{e.objective}</LocaleText>
              </p>
              <span className="text-link">
                <LocaleText>{canonical("m0018")}</LocaleText>
              </span>
            </Link>
          ))}
        </LocaleText>
      </div>
      <div className="notice">
        <LocaleText>{canonical("m0019")}</LocaleText>
      </div>
      <Link className="text-link" href="/lab/instruments">
        <LocaleText>{canonical("m0020")}</LocaleText>
      </Link>
    </>
  );
}
