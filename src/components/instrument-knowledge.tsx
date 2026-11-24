import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import type { AnyTechnicalFact } from "@/lib/knowledge/types";
import { sourceRegistry } from "@/lib/knowledge/sources";
import { knowledgeForInstrument } from "@/lib/knowledge/registry";
import {
  hasVerifiedEvidence,
  formatSpecification,
} from "@/lib/knowledge/verification";
export function FactCard({ fact }: { fact: AnyTechnicalFact }) {
  const source = sourceRegistry.find((x) => x.id === fact.sourceId);
  const verified = hasVerifiedEvidence(fact);
  return (
    <article className="card knowledge-fact">
      <div className="section-head">
        <h3>
          <LocaleText>{fact.labelKo}</LocaleText>
        </h3>
        <span className={`verification-badge ${verified ? "verified" : ""}`}>
          <LocaleText>
            {verified ? canonical("m0394") : canonical("m0395")}
          </LocaleText>
        </span>
      </div>
      <p>
        <LocaleText>{fact.educationKo}</LocaleText>
      </p>
      <p className="spec-value">
        <b>
          <LocaleText>{canonical("m0396")}</LocaleText>
        </b>
        <LocaleText>
          {verified && fact.value
            ? formatSpecification(fact.value)
            : canonical("m0397")}
        </LocaleText>
      </p>
      <details>
        <summary>
          <LocaleText>{canonical("m0398")}</LocaleText>
        </summary>
        <dl className="evidence-list">
          <dt>
            <LocaleText>{canonical("m0399")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{fact.referenceModel}</LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0400")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>
              {fact.verificationDate ?? canonical("m0401")}
            </LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0402")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{fact.conditions}</LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0403")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{fact.simulationLimitations}</LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0404")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>
              {source ? (
                <>
                  <a
                    className="text-link"
                    href={source.officialURL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <LocaleText>
                      {source.kind === "discovery"
                        ? canonical("m0405")
                        : canonical("m0406")}
                    </LocaleText>
                  </a>
                  <p>
                    <LocaleText>{source.note}</LocaleText>
                  </p>
                </>
              ) : (
                canonical("m0407")
              )}
            </LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0408")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>
              {source?.documentTitle ?? canonical("m0409")}
            </LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0410")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{source?.revision ?? canonical("m0409")}</LocaleText> /
            <LocaleText> </LocaleText>
            <LocaleText>
              {fact.sourceSection ?? source?.section ?? canonical("m0409")}
            </LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0411")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{source?.accessedOn ?? canonical("m0281")}</LocaleText>
          </dd>
          <dt>
            <LocaleText>{canonical("m0412")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>
              {fact.reason ??
                (verified ? canonical("m0413") : canonical("m0414"))}
            </LocaleText>
          </dd>
        </dl>
      </details>
    </article>
  );
}
export function InstrumentKnowledgePanel({
  instrumentId,
}: {
  instrumentId: string;
}) {
  const profile = knowledgeForInstrument(instrumentId);
  if (!profile) return null;
  return (
    <section id="instrument-evidence" className="knowledge-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">
            <LocaleText>{canonical("qa0025")}</LocaleText>
          </span>
          <h2>
            <LocaleText>{canonical("m0415")}</LocaleText>
          </h2>
        </div>
        <Link className="text-link" href="/references">
          <LocaleText>{canonical("m0416")}</LocaleText>
        </Link>
      </div>
      <p className="caption">
        <LocaleText>{canonical("m0417")}</LocaleText>
      </p>
      <div className="grid two">
        <LocaleText>
          {profile.facts.map((f) => (
            <FactCard key={f.id} fact={f} />
          ))}
        </LocaleText>
      </div>
    </section>
  );
}
