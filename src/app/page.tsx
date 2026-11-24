import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Activity,
  Gauge,
  Waves,
  Zap,
} from "lucide-react";
import { Waveform } from "@/components/waveform";
import { instruments } from "@/lib/registry";
import { ko } from "@/lib/i18n/ko";
const icons = [Zap, Activity, Gauge, Waves];
export default function Home() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0010")}</LocaleText>
      </div>
      <section className="hero">
        <div>
          <span className="eyebrow">
            <LocaleText>{canonical("m0031")}</LocaleText>
          </span>
          <h1>
            <LocaleText>{canonical("m0032")}</LocaleText>
            <br />
            <em>
              <LocaleText>{canonical("m0033")}</LocaleText>
            </em>
          </h1>
          <p className="tagline">Don't Just Measure. Understand Why.</p>
          <p className="lead">
            <LocaleText>{canonical("m0034")}</LocaleText>
            <br />
            <LocaleText>{canonical("m0035")}</LocaleText>
            <br />
            <LocaleText>{canonical("m0036")}</LocaleText>
          </p>
          <div className="actions">
            <Link className="button" href="/dashboard">
              <LocaleText>{canonical("m0037")}</LocaleText>
              <ArrowRight size={17} />
            </Link>
            <a className="text-link" href="#learning">
              <LocaleText>{canonical("m0038")}</LocaleText>
            </a>
          </div>
          <p className="caption">
            <LocaleText>{canonical("m0039")}</LocaleText>
          </p>
        </div>
        <Waveform />
      </section>
      <section id="learning">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <LocaleText>{canonical("qa0011")}</LocaleText>
            </span>
            <h2>
              <LocaleText>{canonical("m0040")}</LocaleText>
            </h2>
          </div>
          <span className="muted">
            <LocaleText>{canonical("m0041")}</LocaleText>
          </span>
        </div>
        <ol className="steps">
          <LocaleText>
            {ko.steps.map((s, i) => (
              <li key={s}>
                <span>
                  0<LocaleText>{i + 1}</LocaleText>
                </span>
                <h3>
                  <LocaleText>{s}</LocaleText>
                </h3>
                <p>
                  <LocaleText>
                    {
                      [
                        canonical("m0042"),
                        canonical("m0043"),
                        canonical("m0044"),
                        canonical("m0045"),
                        canonical("m0046"),
                      ][i]
                    }
                  </LocaleText>
                </p>
              </li>
            ))}
          </LocaleText>
        </ol>
      </section>
      <section className="safety-banner">
        <ShieldCheck />
        <div>
          <span className="eyebrow">
            <LocaleText>{canonical("qa0012")}</LocaleText>
          </span>
          <h2>
            <LocaleText>{canonical("m0047")}</LocaleText>
          </h2>
          <p>
            <LocaleText>{canonical("m0048")}</LocaleText>
          </p>
          <p className="caption">
            <LocaleText>{canonical("m0049")}</LocaleText>
          </p>
        </div>
        <Link className="text-link" href="/safety">
          <LocaleText>{canonical("m0050")}</LocaleText>
        </Link>
      </section>
      <section>
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <LocaleText>{canonical("qa0013")}</LocaleText>
            </span>
            <h2>
              <LocaleText>{canonical("m0051")}</LocaleText>
            </h2>
          </div>
          <Link className="text-link" href="/instruments">
            <LocaleText>{canonical("m0052")}</LocaleText>
          </Link>
        </div>
        <div className="grid four">
          <LocaleText>
            {instruments.map((x, i) => {
              const Icon = icons[i];
              return (
                <Link
                  className="card instrument-card"
                  key={x.id}
                  href={`/instruments/${x.id}`}
                >
                  <Icon />
                  <h3>
                    <LocaleText>{x.name}</LocaleText>
                  </h3>
                  <p>
                    <LocaleText>{x.quantity}</LocaleText>
                  </p>
                  <span className="text-link">
                    <LocaleText>{canonical("m0053")}</LocaleText>
                  </span>
                </Link>
              );
            })}
          </LocaleText>
        </div>
      </section>
    </>
  );
}
