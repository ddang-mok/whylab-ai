"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import { useLocale } from "next-intl";
import { translate } from "@/lib/i18n/translate";
import { useState } from "react";
import { allFacts, knowledgeRegistry } from "@/lib/knowledge/registry";
import { glossary } from "@/lib/knowledge/glossary";
import { hasVerifiedEvidence } from "@/lib/knowledge/verification";
import { FactCard } from "./instrument-knowledge";
export function KnowledgeExplorer() {
  const locale = useLocale() === "en" ? "en" : "ko";
  const [model, setModel] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const verified = allFacts.filter((f) => hasVerifiedEvidence(f)).length;
  const facts = allFacts.filter(
    (f) =>
      (model === "all" || f.referenceModel === model) &&
      (status === "all" || (status === "verified") === hasVerifiedEvidence(f)),
  );
  const terms = glossary.filter((t) =>
    `${t.english} ${translate(t.korean, locale)} ${translate(t.explanationKo, locale)} ${translate(t.limitationKo, locale)}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <section id="knowledge">
        <div className="section-head">
          <h2>
            <LocaleText>{canonical("m0543")}</LocaleText>
          </h2>
          <span className="muted">
            <LocaleText>{canonical("m0544")}</LocaleText>
            <LocaleText>{verified}</LocaleText> /{" "}
            <LocaleText>{allFacts.length}</LocaleText>
          </span>
        </div>
        <div className="notice">
          <LocaleText>{canonical("m0545")}</LocaleText>
        </div>
        <div className="knowledge-filters">
          <label>
            <LocaleText>{canonical("m0546")}</LocaleText>
            <LocaleAttributes>
              <select
                aria-label={canonical("m0546")}
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="all">
                  <LocaleText>{canonical("m0547")}</LocaleText>
                </option>
                <LocaleText>
                  {Object.values(knowledgeRegistry).map((p) => (
                    <option key={p.referenceModel} value={p.referenceModel}>
                      <LocaleText>{p.publicCategory}</LocaleText>
                    </option>
                  ))}
                </LocaleText>
              </select>
            </LocaleAttributes>
          </label>
          <label>
            <LocaleText>{canonical("m0548")}</LocaleText>
            <LocaleAttributes>
              <select
                aria-label={canonical("m0548")}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">
                  <LocaleText>{canonical("m0549")}</LocaleText>
                </option>
                <option value="verified">
                  <LocaleText>{canonical("m0550")}</LocaleText>
                </option>
                <option value="unverified">
                  <LocaleText>{canonical("m0551")}</LocaleText>
                </option>
              </select>
            </LocaleAttributes>
          </label>
        </div>
        <p aria-live="polite" className="caption">
          <LocaleText>{canonical("m0552")}</LocaleText>
          <LocaleText>{facts.length}</LocaleText>
          <LocaleText>{canonical("m0553")}</LocaleText>
        </p>
        <div className="grid two">
          <LocaleText>
            {facts.map((f) => (
              <FactCard key={f.id} fact={f} />
            ))}
          </LocaleText>
        </div>
        <LocaleText>
          {facts.length === 0 && (
            <div className="empty">
              <LocaleText>{canonical("m0554")}</LocaleText>
            </div>
          )}
        </LocaleText>
      </section>
      <section id="glossary">
        <h2>
          <LocaleText>{canonical("m0555")}</LocaleText>
        </h2>
        <p className="caption">
          <LocaleText>{canonical("m0556")}</LocaleText>
        </p>
        <label>
          <LocaleText>{canonical("m0557")}</LocaleText>
          <LocaleAttributes>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={canonical("m0558")}
            />
          </LocaleAttributes>
        </label>
        <div className="grid two">
          <LocaleText>
            {terms.map((t) => (
              <article className="card" key={t.id}>
                <span className="eyebrow">
                  <LocaleText>{t.english}</LocaleText>
                </span>
                <h3>
                  <LocaleText>{t.korean}</LocaleText>
                </h3>
                <p>
                  <LocaleText>{t.explanationKo}</LocaleText>
                </p>
                <p className="caption">
                  <LocaleText>{canonical("m0559")}</LocaleText>
                  <LocaleText>{t.limitationKo}</LocaleText>
                </p>
              </article>
            ))}
          </LocaleText>
        </div>
        <LocaleText>
          {terms.length === 0 && (
            <p role="status">
              <LocaleText>{canonical("m0560")}</LocaleText>
            </p>
          )}
        </LocaleText>
      </section>
    </>
  );
}
