"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { useEffect, useState } from "react";
import { investigationCases } from "@/lib/investigations/registry";
import {
  decodeInvestigation,
  investigationKey,
} from "@/lib/investigations/state";
export function InvestigationHub() {
  const [status, setStatus] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setStatus(
        Object.fromEntries(
          investigationCases.map((s) => {
            const d = decodeInvestigation(
              s,
              localStorage.getItem(investigationKey(s.id)),
            );
            return [
              s.id,
              d.attempts.some((a) => a.outcome === "supported")
                ? canonical("m0446")
                : d.unlocked
                  ? canonical("m0447", {
                      p0: d.history.length,
                    })
                  : canonical("m0448"),
            ];
          }),
        ),
      );
    } catch {
      setError(canonical("m0449"));
    }
  }, []);
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0030")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0450")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0451")}</LocaleText>
      </p>
      <div className="notice">
        <LocaleText>{canonical("m0452")}</LocaleText>
      </div>
      <LocaleText>
        {error && (
          <p role="alert">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <div className="grid two">
        <LocaleText>
          {investigationCases.map((s, i) => (
            <Link
              className="card"
              href={`/lab/troubleshooting/${s.id}`}
              key={s.id}
            >
              <span className="eyebrow">
                {" "}
                <LocaleText>{canonical("qa0031")}</LocaleText>{" "}
                <LocaleText>{i + 1}</LocaleText>
              </span>
              <h2>
                <LocaleText>{s.title}</LocaleText>
              </h2>
              <p>
                <LocaleText>{s.question}</LocaleText>
              </p>
              <p>
                <LocaleText>{status[s.id] ?? canonical("m0453")}</LocaleText>
              </p>
              <span className="text-link">
                <LocaleText>{canonical("m0454")}</LocaleText>
              </span>
            </Link>
          ))}
        </LocaleText>
      </div>
      <Link className="text-link" href="/lab/experiments">
        <LocaleText>{canonical("m0455")}</LocaleText>
      </Link>
    </>
  );
}
