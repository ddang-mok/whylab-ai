"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { safetyModules } from "@/lib/instrument-safety/modules";
import { useSafetyTraining } from "./use-safety-training";
export function InstrumentSafetyHub() {
  const { state, ready, error } = useSafetyTraining();
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0026")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0418")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0419")}</LocaleText>
      </p>
      <div className="notice">
        <LocaleText>{canonical("m0420")}</LocaleText>
      </div>
      <LocaleText>
        {error && (
          <p role="alert">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <div className="actions">
        <Link className="text-link" href="/safety">
          <LocaleText>{canonical("m0421")}</LocaleText>
        </Link>
        <Link className="button" href="/safety/prelab">
          <LocaleText>{canonical("m0069")}</LocaleText>
        </Link>
      </div>
      <section className="grid two safety-module-grid">
        <LocaleText>
          {safetyModules.map((m) => (
            <Link
              className="card"
              key={m.id}
              href={`/safety/instruments/${m.id}`}
            >
              <span className="eyebrow">
                <LocaleText>{canonical("qa0027")}</LocaleText>
              </span>
              <h2>
                <LocaleText>{m.title}</LocaleText>
              </h2>
              <p>
                <LocaleText>
                  {m.topics.map((t) => t.title).join(" · ")}
                </LocaleText>
              </p>
              <p>
                <LocaleText>{canonical("m0422")}</LocaleText>
                <LocaleText> </LocaleText>
                <LocaleText>
                  {ready
                    ? m.scenarios.filter((s) =>
                        state.completedScenarios.includes(s.id),
                      ).length
                    : 0}
                </LocaleText>
                <LocaleText> </LocaleText>/{" "}
                <LocaleText>{m.scenarios.length}</LocaleText>
              </p>
              <span className="text-link">
                <LocaleText>{canonical("m0423")}</LocaleText>
              </span>
            </Link>
          ))}
        </LocaleText>
      </section>
    </>
  );
}
