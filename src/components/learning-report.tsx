"use client";
import type { ExperimentConfig } from "@/lib/experiments/types";
import { useEffect, useState } from "react";
import Link from "next/link";
import { message } from "@/lib/i18n/translate";
import { useLocale } from "next-intl";
import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "./locale-text";
import {
  captureReport,
  decodeReports,
  exportReport,
  reportSources,
  reportView,
  REPORT_KEY,
  type LearningReport,
  type ReportSource,
} from "@/lib/reports/model";
import { buildContext } from "@/lib/tutor/context";
import {
  axes,
  feedbackText,
  questions,
  hints,
  misconceptions,
  stageLabels,
} from "@/lib/tutor/bank";
import { safetyLessons } from "@/lib/safety";
import { allScenarios } from "@/lib/instrument-safety/modules";
import { prelabChecklist } from "@/lib/instrument-safety/checklist";
import {
  hypotheses as hypothesisOptions,
  caseById,
} from "@/lib/investigations/registry";

function StudentText({ value }: { value: string | undefined }) {
  return (
    <p className="student-original">
      {value?.trim() ? (
        <LocaleText verbatim>{value}</LocaleText>
      ) : (
        <LocaleText>{canonical("r_none")}</LocaleText>
      )}
    </p>
  );
}
export function LearningReports() {
  const locale = useLocale() === "en" ? "en" : "ko";
  const [sources, setSources] = useState<ReportSource[]>([]),
    [sourceKey, setSourceKey] = useState("");
  const [reports, setReports] = useState<LearningReport[]>([]),
    [selected, setSelected] = useState("");
  const [reflection, setReflection] = useState(""),
    [error, setError] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const sourceList = reportSources(localStorage),
        archive = decodeReports(localStorage.getItem(REPORT_KEY));
      setSources(sourceList);
      setSourceKey(sourceList[0]?.key || "");
      setReports(archive.reports);
      setSelected(archive.reports[0]?.id || "");
      if (archive.rejected) setError(canonical("r_recovery"));
    } catch {
      setError(canonical("r_error"));
    }
    setReady(true);
  }, []);
  const source = sources.find((s) => s.key === sourceKey),
    report = reports.find((r) => r.id === selected);
  function persist(next: LearningReport[]) {
    localStorage.setItem(REPORT_KEY, JSON.stringify(next));
    setReports(next);
    setError("");
  }
  function save() {
    if (!source || !reflection.trim()) return;
    try {
      const report = captureReport(
        localStorage,
        source,
        reflection,
        crypto.randomUUID(),
        new Date().toISOString(),
      );
      persist([report, ...reports]);
      setSelected(report.id);
      setReflection("");
    } catch {
      setError(canonical("r_error"));
    }
  }
  function download() {
    if (!report) return;
    try {
      const url = URL.createObjectURL(
        new Blob([exportReport(report, locale)], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `whylab-report-${report.id}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(canonical("r_error"));
    }
  }
  return (
    <>
      <h1>
        <LocaleText>{canonical("r_title")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("r_intro")}</LocaleText>
      </p>
      <p className="notice">
        <LocaleText>{canonical("r_caution")}</LocaleText>
      </p>
      {error && (
        <LocaleAttributes>
          <p role="alert" aria-label={canonical("r_notice")}>
            <LocaleText>{error}</LocaleText>
          </p>
        </LocaleAttributes>
      )}
      {!ready ? (
        <p role="status">
          <LocaleText>{canonical("m0740")}</LocaleText>
        </p>
      ) : (
        <section className="card report-create">
          <p>
            <LocaleText>{canonical("r_snapshot")}</LocaleText>
          </p>
          {sources.length ? (
            <>
              <label>
                <LocaleText>{canonical("r_source")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("r_source")}
                    value={sourceKey}
                    onChange={(e) => setSourceKey(e.target.value)}
                  >
                    {sources.map((s) => (
                      <option key={s.key} value={s.key}>
                        <LocaleText>
                          {canonical(
                            s.origin === "tutor"
                              ? "r_tutor"
                              : s.origin === "experiment"
                                ? "r_experiment"
                                : "r_investigation",
                          )}
                        </LocaleText>{" "}
                        ·{" "}
                        <LocaleText>{buildContext(s.context).title}</LocaleText>{" "}
                        · <LocaleText verbatim>{s.runDate}</LocaleText>
                      </option>
                    ))}
                  </select>
                </LocaleAttributes>
              </label>
              {source && (
                <p className="caption">
                  <LocaleText>{buildContext(source.context).title}</LocaleText>{" "}
                  · <LocaleText verbatim>{source.runDate}</LocaleText>
                </p>
              )}
              <label>
                <LocaleText>{canonical("r_personal")}</LocaleText>
                <LocaleAttributes>
                  <textarea
                    aria-label={canonical("r_personal")}
                    maxLength={4000}
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                  />
                </LocaleAttributes>
              </label>
              <button
                className="button"
                disabled={!source || !reflection.trim() || reports.length >= 20}
                onClick={save}
              >
                <LocaleText>{canonical("r_save")}</LocaleText>
              </button>
              {reports.length >= 20 && (
                <p>
                  <LocaleText>{canonical("r_limit")}</LocaleText>
                </p>
              )}
            </>
          ) : (
            <p>
              <LocaleText>{canonical("r_empty")}</LocaleText>
            </p>
          )}
          <div className="actions">
            <Link className="text-link" href="/lab/experiments">
              <LocaleText>{canonical("m0752")}</LocaleText>
            </Link>
            <Link className="text-link" href="/reflection/tutor">
              <LocaleText>{canonical("m0065")}</LocaleText>
            </Link>
            <Link className="text-link" href="/reflection">
              <LocaleText>{canonical("r_notes")}</LocaleText>
            </Link>
          </div>
        </section>
      )}
      {reports.length > 0 && (
        <section className="card">
          <label>
            <LocaleText>{canonical("r_saved")}</LocaleText>
            <LocaleAttributes>
              <select
                aria-label={canonical("r_saved")}
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    <LocaleText>
                      {buildContext(r.source.context).title}
                    </LocaleText>{" "}
                    · <LocaleText verbatim>{r.createdAt}</LocaleText>
                  </option>
                ))}
              </select>
            </LocaleAttributes>
          </label>
          <p className="caption">
            <LocaleText>{canonical("r_export_notice")}</LocaleText>
          </p>
          <div className="actions">
            <button className="button secondary" onClick={download}>
              <LocaleText>{canonical("r_export")}</LocaleText>
            </button>
            <button
              className="text-button"
              onClick={() => {
                if (!report) return;
                try {
                  const next = reports.filter((r) => r.id !== report.id);
                  persist(next);
                  setSelected(next[0]?.id || "");
                } catch {
                  setError(canonical("r_error"));
                }
              }}
            >
              <LocaleText>{canonical("r_delete")}</LocaleText>
            </button>
          </div>
        </section>
      )}
      {report && <ReportBody report={report} />}
    </>
  );
}
function ReportBody({ report }: { report: LearningReport }) {
  const locale = useLocale(),
    format = new Intl.NumberFormat(locale, { maximumSignificantDigits: 7 });
  const { context, comparisons, history, warnings } = reportView(report),
    input = report.source.context;
  const config = context.settings as ExperimentConfig;
  const tutor = report.source.tutor,
    last = tutor?.responses.at(-1);
  const studentReflection = input.studentReflection;
  const hypotheses = tutor?.answers
    .filter((a) => a.stage === "hypothesis" || a.stage === "interpretation")
    .map((a) => a.text)
    .join("\n");
  const revised = tutor?.answers
    .filter((a) => a.stage === "reflection")
    .map((a) => a.text)
    .join("\n");
  const numeric = (v: number | string | null) =>
    typeof v === "number" ? (
      format.format(v)
    ) : v === null ? (
      <LocaleText>{canonical("r_none")}</LocaleText>
    ) : (
      <LocaleText>{v}</LocaleText>
    );
  return (
    <article className="report-body" data-testid="learning-report">
      <header className="card">
        <h2>
          <LocaleText>{context.title}</LocaleText>
        </h2>
        <p>
          <LocaleText>{canonical("r_source")}</LocaleText>:{" "}
          <LocaleText>
            {canonical(
              report.source.origin === "tutor"
                ? "r_tutor"
                : report.source.origin === "experiment"
                  ? "r_experiment"
                  : "r_investigation",
            )}
          </LocaleText>
        </p>
        <p>
          <LocaleText>{canonical("r_date")}</LocaleText>:{" "}
          <time dateTime={report.createdAt}>
            {new Date(report.createdAt).toLocaleString(locale)}
          </time>
        </p>
        <p>
          <LocaleText>{canonical("r_origin_date")}</LocaleText>:{" "}
          <LocaleText verbatim>{report.source.runDate}</LocaleText>
        </p>
      </header>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_objective")}</LocaleText>
        </h2>
        <p>
          <LocaleText>{context.objectives}</LocaleText>
        </p>
        {context.equations.map((eq) => (
          <p key={eq}>
            <code>
              <LocaleText verbatim>{eq}</LocaleText>
            </code>
          </p>
        ))}
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_safety")}</LocaleText>
        </h2>
        <p>
          <LocaleText>{canonical("r_completed")}</LocaleText>:{" "}
          {report.safety.lessons.length} / {safetyLessons.length}
        </p>
        <ul>
          {report.safety.lessons.map((id) => (
            <li key={id}>
              <LocaleText>
                {safetyLessons.find((l) => l.id === id)!.title}
              </LocaleText>
            </li>
          ))}
        </ul>
        <ul>
          {report.safety.scenarios.map((id) => (
            <li key={id}>
              <LocaleText>
                {allScenarios.find((s) => s.id === id)!.title}
              </LocaleText>
            </li>
          ))}
        </ul>
        <dl>
          {prelabChecklist.map((item) => (
            <div key={item.id}>
              <dt>
                <LocaleText>{item.title}</LocaleText>
              </dt>
              <dd>
                <LocaleText>
                  {canonical(
                    report.safety.checklist[item.id] === "understood"
                      ? "r_understood"
                      : report.safety.checklist[item.id] === "uncertain"
                        ? "r_uncertain"
                        : "r_not_reviewed",
                  )}
                </LocaleText>
              </dd>
            </div>
          ))}
        </dl>
        <StudentText value={report.safety.instructorNotes} />
        <p className="caption">
          <LocaleText>{canonical("r_caution")}</LocaleText>
        </p>
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_settings")}</LocaleText>
        </h2>
        <dl className="grid two">
          {(
            [
              ["r_resistance", config.resistance],
              ...(input.id === "dc-ohms-law" ||
              (input.kind === "investigation" &&
                caseById(input.id)?.kind === "dc")
                ? [
                    ["r_voltage", config.voltage],
                    ["r_limit_current", config.currentLimit],
                  ]
                : [
                    ["r_capacitance", config.capacitance],
                    ["r_frequency", config.frequency],
                    ["r_amplitude", config.vpp],
                  ]),
            ] as [
              (
                | "r_resistance"
                | "r_voltage"
                | "r_limit_current"
                | "r_capacitance"
                | "r_frequency"
                | "r_amplitude"
              ),
              number,
            ][]
          ).map(([label, value]) => (
            <div key={label}>
              <dt>
                <LocaleText>{canonical(label)}</LocaleText>
              </dt>
              <dd>{numeric(value)}</dd>
            </div>
          ))}
        </dl>
        <details>
          <summary>
            <LocaleText>{canonical("r_advanced")}</LocaleText>
          </summary>
          <pre>
            <LocaleText verbatim>
              {JSON.stringify(context.settings, null, 2)}
            </LocaleText>
          </pre>
        </details>
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_prediction")}</LocaleText>
        </h2>
        {input.kind === "experiment" ? (
          <>
            <h3>
              <LocaleText>
                {canonical(input.id === "rc-low-pass" ? "m0312" : "m0313")}
              </LocaleText>
            </h3>
            <StudentText value={input.prediction.first} />
            <h3>
              <LocaleText>
                {canonical(input.id === "rc-low-pass" ? "m0314" : "m0315")}
              </LocaleText>
            </h3>
            <StudentText value={input.prediction.second} />
            <StudentText value={input.prediction.reason} />
          </>
        ) : (
          <>
            <StudentText value={input.prediction} />
            <StudentText value={input.predictionReason} />
          </>
        )}
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_values")}</LocaleText>
        </h2>
        <p className="caption">
          <LocaleText>{canonical("r_precision")}</LocaleText>
        </p>
        <div
          className="report-table"
          role="region"
          aria-label={message("r_values", locale === "en" ? "en" : "ko")}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th>
                  <LocaleText>{canonical("r_quantity")}</LocaleText>
                </th>
                <th>
                  <LocaleText>{canonical("r_value")}</LocaleText>
                </th>
                <th>
                  <LocaleText>{canonical("r_basis")}</LocaleText>
                </th>
              </tr>
            </thead>
            <tbody>
              {context.facts.map((f) => (
                <tr key={f.id}>
                  <th scope="row">
                    <LocaleText>{f.label}</LocaleText>
                  </th>
                  <td>
                    {numeric(f.value)}{" "}
                    <LocaleText verbatim>{f.unit}</LocaleText>
                  </td>
                  <td>
                    <LocaleText>
                      {canonical(
                        f.basis === "theory" ? "r_theory" : "r_simulation",
                      )}
                    </LocaleText>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {warnings.length > 0 && (
        <section className="notice">
          <h2>
            <LocaleText>{canonical("r_warnings")}</LocaleText>
          </h2>
          <ul>
            {warnings.map((w) => (
              <li key={w}>
                <LocaleText>{w}</LocaleText>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_comparisons")}</LocaleText>
        </h2>
        <p>
          <LocaleText>
            {canonical(
              input.kind === "experiment"
                ? "r_compare_theory"
                : "r_compare_trials",
            )}
          </LocaleText>
        </p>
        <div
          className="report-table"
          role="region"
          tabIndex={0}
          aria-label={message("r_comparisons", locale === "en" ? "en" : "ko")}
        >
          <table>
            <thead>
              <tr>
                <th>
                  <LocaleText>{canonical("r_quantity")}</LocaleText>
                </th>
                <th>
                  <LocaleText>{canonical("r_before")}</LocaleText>
                </th>
                <th>
                  <LocaleText>{canonical("r_after")}</LocaleText>
                </th>
                <th>
                  <LocaleText>{canonical("r_difference")}</LocaleText>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((v) => (
                <tr key={v.label}>
                  <th scope="row">
                    <LocaleText>
                      {v.label === "gain"
                        ? canonical("r_gain")
                        : v.label === "phase"
                          ? canonical("r_phase")
                          : v.label === "current"
                            ? canonical("r_current")
                            : v.label}
                    </LocaleText>{" "}
                    (<LocaleText verbatim>{v.unit}</LocaleText>)
                  </th>
                  <td>{numeric(v.before)}</td>
                  <td>{numeric(v.after)}</td>
                  <td>
                    {numeric(
                      v.before === null || v.after === null
                        ? null
                        : v.after - v.before,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_hypothesis")}</LocaleText>
        </h2>
        <StudentText
          value={
            report.source.reasoning.hypothesis ||
            studentReflection?.hypothesis ||
            (input.kind === "investigation"
              ? input.initialHypothesis.reason
              : hypotheses)
          }
        />
        <h3>
          <LocaleText>{canonical("r_evidence")}</LocaleText>
        </h3>
        <StudentText
          value={
            report.source.reasoning.evidence || studentReflection?.evidence
          }
        />
        <h3>
          <LocaleText>{canonical("r_revised")}</LocaleText>
        </h3>
        <StudentText
          value={
            report.source.reasoning.explanation ||
            studentReflection?.explanation ||
            revised
          }
        />
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_history")}</LocaleText>
        </h2>
        {history.length ? (
          history.map((trial, i) => (
            <details key={i}>
              <summary>
                {i + 1}.{" "}
                <LocaleText>
                  {input.kind === "investigation"
                    ? caseById(input.id)?.controls.find(
                        (v) => v.id === trial.variable,
                      )?.label
                    : trial.variable}
                </LocaleText>{" "}
                = <LocaleText verbatim>{String(trial.value)}</LocaleText>
              </summary>
              <p>
                <LocaleText verbatim>{trial.date}</LocaleText>
              </p>
              <p>
                <LocaleText>{canonical("r_trial_hypothesis")}</LocaleText>:{" "}
                <LocaleText>
                  {
                    hypothesisOptions.find((h) => h.id === trial.hypothesis)
                      ?.label
                  }
                </LocaleText>
              </p>
              <StudentText value={trial.reason} />
              <ul>
                {trial.fields.map((f) => (
                  <li key={f.id}>
                    <LocaleText>{f.label}</LocaleText>: {numeric(f.value)}{" "}
                    <LocaleText verbatim>{f.unit}</LocaleText> ·{" "}
                    <LocaleText>
                      {canonical(
                        f.id === "cutoff" ? "r_theory" : "r_simulation",
                      )}
                    </LocaleText>
                  </li>
                ))}
              </ul>
            </details>
          ))
        ) : (
          <p>
            <LocaleText>{canonical("r_no_history")}</LocaleText>
          </p>
        )}
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_personal")}</LocaleText>
        </h2>
        <StudentText value={report.personalReflection} />
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_feedback")}</LocaleText>
        </h2>
        {tutor && last ? (
          <>
            <p className="notice">
              <LocaleText>
                {canonical(last.mode === "online" ? "r_online" : "r_offline")}
              </LocaleText>
            </p>
            {axes.map((axis, i) => (
              <div key={axis}>
                <h3>
                  <LocaleText>
                    {canonical(
                      (["m0784", "m0785", "m0786", "m0787", "m0788"] as const)[
                        i
                      ],
                    )}
                  </LocaleText>
                </h3>
                <p>
                  <LocaleText>
                    {feedbackText[last.decision.feedback[axis]]}
                  </LocaleText>
                </p>
              </div>
            ))}
            <details>
              <summary>
                <LocaleText>{canonical("r_dialogue")}</LocaleText>
              </summary>
              {tutor.answers.map((a, i) => (
                <div key={i}>
                  <strong>
                    <LocaleText>{canonical("r_student")}</LocaleText> ·{" "}
                    <LocaleText>{stageLabels[a.stage]}</LocaleText>
                  </strong>
                  <StudentText value={a.text} />
                </div>
              ))}
              {tutor.responses.map((r, i) => (
                <div key={i}>
                  <p>
                    <LocaleText>
                      {canonical(
                        r.mode === "online" ? "r_online" : "r_offline",
                      )}
                    </LocaleText>
                  </p>
                  <p>
                    <LocaleText>
                      {questions[r.decision.questionId].text}
                    </LocaleText>
                  </p>
                  {r.decision.hintId && (
                    <p>
                      <LocaleText>{hints[r.decision.hintId]}</LocaleText>
                    </p>
                  )}
                  {r.decision.misconceptionId && (
                    <p>
                      <LocaleText>
                        {misconceptions[r.decision.misconceptionId]}
                      </LocaleText>
                    </p>
                  )}
                </div>
              ))}
            </details>
          </>
        ) : (
          <p>
            <LocaleText>{canonical("r_no_feedback")}</LocaleText>
          </p>
        )}
      </section>
      <section className="card">
        <h2>
          <LocaleText>{canonical("r_assumptions")}</LocaleText>
        </h2>
        <ul>
          {context.assumptions.map((a) => (
            <li key={a}>
              <LocaleText>{a}</LocaleText>
            </li>
          ))}
        </ul>
        {context.references.length ? (
          context.references.map((r) => (
            <p key={r.id}>
              <a href={r.url} rel="noreferrer" target="_blank">
                <LocaleText>{r.label}</LocaleText>
              </a>
            </p>
          ))
        ) : (
          <p>
            <LocaleText>{canonical("r_no_refs")}</LocaleText>
          </p>
        )}
        <Link href="/references" className="text-link">
          <LocaleText>{canonical("m0730")}</LocaleText>
        </Link>
      </section>
    </article>
  );
}
