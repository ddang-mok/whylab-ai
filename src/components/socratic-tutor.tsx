"use client";

import { useLocale } from "next-intl";
import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  questions,
  stageLabels,
  stages,
  hints,
  misconceptions,
  feedbackText,
  axes,
} from "@/lib/tutor/bank";
import { localTutorSources, type SourceChoice } from "@/lib/tutor/sources";
import {
  TUTOR_KEY,
  decodeTutorArchive,
  type TutorSession,
} from "@/lib/tutor/sessions";
import { buildContext } from "@/lib/tutor/context";
import { offlineDecision, validateDecision } from "@/lib/tutor/engine";
import {
  requestSchema,
  type TutorRequest,
  type TutorResponse,
} from "@/lib/tutor/contracts";
export function SocraticTutor() {
  const locale = useLocale() === "en" ? "en" : "ko";
  const [sources, setSources] = useState<SourceChoice[]>([]),
    [sessions, setSessions] = useState<TutorSession[]>([]),
    [selected, setSelected] = useState(""),
    [source, setSource] = useState(""),
    [ready, setReady] = useState(false),
    [dirty, setDirty] = useState(false),
    [error, setError] = useState(""),
    [answer, setAnswer] = useState(""),
    [busy, setBusy] = useState(false),
    [available, setAvailable] = useState(false),
    [online, setOnline] = useState(false),
    [csrf, setCsrf] = useState(""),
    [consent, setConsent] = useState(false),
    [username, setUsername] = useState(""),
    [password, setPassword] = useState("");
  useEffect(() => {
    try {
      const choices = localTutorSources(localStorage);
      setSources(choices);
      setSource(
        choices.find((s) => s.id === location.hash.slice(1))?.id ??
          choices[0]?.id ??
          "",
      );
      const restored = decodeTutorArchive(localStorage.getItem(TUTOR_KEY));
      const saved = restored.sessions;
      if (restored.rejected) setError(canonical("m0731"));
      setSessions(saved);
      setSelected(saved[0]?.id ?? "");
    } catch {
      setError(canonical("m0732"));
    }
    setReady(true);
    fetch("/api/tutor/session")
      .then((r) => r.json())
      .then((d) => setAvailable(d.onlineAvailable === true))
      .catch(() => setAvailable(false));
  }, []);
  useEffect(() => {
    if (ready && dirty)
      try {
        localStorage.setItem(TUTOR_KEY, JSON.stringify(sessions));
      } catch {
        setError(canonical("m0733"));
      }
  }, [ready, dirty, sessions]);
  const session = sessions.find((s) => s.id === selected);
  const context = session ? buildContext(session.context) : null;
  const last = session?.responses.at(-1);
  const stage = last?.decision.stage ?? "observation";
  function create() {
    const choice = sources.find((s) => s.id === source);
    if (!choice || sessions.length >= 20) return;
    const req: TutorRequest = {
      locale,
      context: choice.context,
      stage: "observation",
      intent: "start",
      hintLevel: 0,
      answers: [],
    };
    const d = offlineDecision(req, buildContext(choice.context));
    const s: TutorSession = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      title: choice.title,
      context: choice.context,
      answers: [],
      responses: [
        {
          mode: "offline",
          reason: "initial-practice",
          decision: d,
          afterAnswers: 0,
        },
      ],
      hintLevel: 0,
    };
    setDirty(true);
    setSessions((v) => [s, ...v]);
    setSelected(s.id);
    setAnswer("");
    setError("");
  }
  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/tutor/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          consent,
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (typeof d.csrf !== "string") throw new Error();
      setCsrf(d.csrf);
      setOnline(true);
      setPassword("");
    } catch {
      setOnline(false);
      setError(canonical("m0734"));
    } finally {
      setBusy(false);
    }
  }
  async function send(intent: "reply" | "hint" | "advance") {
    if (!session || !context || !last || busy) return;
    const answers = [...session.answers];
    if (answer.trim() && intent !== "hint")
      answers.push({
        stage,
        questionId: last.decision.questionId,
        text: answer.trim(),
      });
    const raw = {
      locale,
      context: session.context,
      stage,
      intent,
      hintLevel: session.hintLevel,
      answers,
    };
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      setError(canonical("m0735"));
      return;
    }
    const req = parsed.data;
    let response: TutorResponse;
    setBusy(true);
    setError("");
    try {
      if (online && consent && csrf) {
        const result = await fetch("/api/tutor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tutor-csrf": csrf,
          },
          body: JSON.stringify(req),
          signal: AbortSignal.timeout(20000),
        });
        if (!result.ok) {
          setError(
            result.status === 429 ? canonical("m0736") : canonical("m0737"),
          );
          throw new Error();
        }
        const data = await result.json();
        if (!["online", "offline"].includes(data.mode)) throw new Error();
        response = {
          mode: data.mode,
          reason: typeof data.reason === "string" ? data.reason : null,
          decision: validateDecision(data.decision, req, context),
        };
        if (response.mode === "offline") {
          setOnline(false);
          setError(canonical("m0738"));
        }
      } else
        response = {
          mode: "offline",
          reason: "practice-selected",
          decision: offlineDecision(req, context),
        };
    } catch {
      setOnline(false);
      response = {
        mode: "offline",
        reason: "online-unavailable",
        decision: offlineDecision(req, context),
      };
      setError((v) => v || canonical("m0739"));
    }
    setDirty(true);
    setSessions((v) =>
      v.map((s) =>
        s.id === session.id
          ? {
              ...s,
              answers,
              responses: [
                ...s.responses,
                {
                  ...response,
                  afterAnswers: answers.length,
                },
              ],
              hintLevel:
                intent === "hint" ? Math.min(s.hintLevel + 1, 3) : s.hintLevel,
            }
          : s,
      ),
    );
    if (intent !== "hint") setAnswer("");
    setBusy(false);
  }
  if (!ready)
    return (
      <p role="status">
        <LocaleText>{canonical("m0740")}</LocaleText>
      </p>
    );
  return (
    <>
      <p className="actions">
        <Link className="text-link" href="/reports">
          <LocaleText>{canonical("r_next")}</LocaleText>
        </Link>
        <Link className="text-link" href="/lab/troubleshooting">
          <LocaleText>{canonical("r_trials")}</LocaleText>
        </Link>
      </p>
      <div className="page-label">
        <LocaleText>{canonical("qa0040")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0741")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0742")}</LocaleText>
      </p>
      <div className="notice" data-testid="tutor-mode">
        <strong>
          <LocaleText>
            {online ? canonical("m0743") : canonical("m0744")}
          </LocaleText>
        </strong>
        <p>
          <LocaleText>
            {available ? canonical("m0745") : canonical("m0746")}
          </LocaleText>
        </p>
      </div>
      <LocaleText>
        {error && (
          <LocaleAttributes>
            <p role="alert" aria-label={canonical("m0747")}>
              <LocaleText>{error}</LocaleText>
            </p>
          </LocaleAttributes>
        )}
      </LocaleText>
      <section className="card">
        <h2>
          <LocaleText>{canonical("m0748")}</LocaleText>
        </h2>
        <LocaleText>
          {sources.length ? (
            <>
              <label>
                <LocaleText>{canonical("m0749")}</LocaleText>
                <LocaleAttributes>
                  <select
                    aria-label={canonical("m0749")}
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                  >
                    <LocaleText>
                      {sources.map((s) => (
                        <option key={s.id} value={s.id}>
                          <LocaleText>{s.title}</LocaleText>
                        </option>
                      ))}
                    </LocaleText>
                  </select>
                </LocaleAttributes>
              </label>
              <button
                className="button"
                disabled={busy || sessions.length >= 20}
                onClick={create}
              >
                <LocaleText>{canonical("m0750")}</LocaleText>
              </button>
            </>
          ) : (
            <p>
              <LocaleText>{canonical("m0751")}</LocaleText>
              <LocaleText> </LocaleText>
              <Link className="text-link" href="/lab/experiments">
                <LocaleText>{canonical("m0752")}</LocaleText>
              </Link>
            </p>
          )}
        </LocaleText>
        <p className="caption">
          <LocaleText>{canonical("m0753")}</LocaleText>
        </p>
      </section>
      <LocaleText>
        {available && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0754")}</LocaleText>
            </h2>
            <label className="option">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (!e.target.checked) setOnline(false);
                }}
              />
              <LocaleText>{canonical("m0755")}</LocaleText>
            </label>
            <p className="caption">
              <LocaleText>{canonical("m0756")}</LocaleText>
            </p>
            <LocaleText>
              {online ? (
                <button
                  className="button secondary"
                  onClick={() => setOnline(false)}
                >
                  <LocaleText>{canonical("m0757")}</LocaleText>
                </button>
              ) : (
                <form onSubmit={login}>
                  <label>
                    <LocaleText>{canonical("m0610")}</LocaleText>
                    <LocaleAttributes>
                      <input
                        aria-label={canonical("m0610")}
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        maxLength={32}
                      />
                    </LocaleAttributes>
                  </label>
                  <label>
                    <LocaleText>{canonical("m0758")}</LocaleText>
                    <LocaleAttributes>
                      <input
                        aria-label={canonical("m0758")}
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        maxLength={128}
                      />
                    </LocaleAttributes>
                  </label>
                  <button
                    className="button"
                    disabled={!consent || !username || !password || busy}
                  >
                    <LocaleText>{canonical("m0759")}</LocaleText>
                  </button>
                </form>
              )}
            </LocaleText>
          </section>
        )}
      </LocaleText>
      <LocaleText>
        {sessions.length > 0 && (
          <section className="card">
            <label>
              <LocaleText>{canonical("m0760")}</LocaleText>
              <LocaleAttributes>
                <select
                  aria-label={canonical("m0760")}
                  disabled={busy}
                  value={selected}
                  onChange={(e) => {
                    setSelected(e.target.value);
                    setAnswer("");
                    setError("");
                  }}
                >
                  <LocaleText>
                    {sessions.map((s, i) => (
                      <option key={s.id} value={s.id}>
                        <LocaleText>{i + 1}</LocaleText>.{" "}
                        <LocaleText>{s.title}</LocaleText>
                      </option>
                    ))}
                  </LocaleText>
                </select>
              </LocaleAttributes>
            </label>
            <button
              className="text-button"
              disabled={busy}
              onClick={() => {
                const next = sessions.filter((s) => s.id !== selected);
                setDirty(true);
                setSessions(next);
                setSelected(next[0]?.id ?? "");
              }}
            >
              <LocaleText>{canonical("m0761")}</LocaleText>
            </button>
          </section>
        )}
      </LocaleText>
      <LocaleText verbatim>
        {session && context && last && (
          <div className="grid two">
            <section className="card tutor-dialog">
              <h2>
                <LocaleText>{session.title}</LocaleText> ·{" "}
                <LocaleText>{stageLabels[stage]}</LocaleText>
              </h2>
              <p className="caption">
                <LocaleText>{canonical("m0762")}</LocaleText>
                <LocaleText>
                  {stages.map((s) => stageLabels[s]).join(" → ")}
                </LocaleText>
              </p>
              <LocaleAttributes>
                <div aria-label={canonical("m0763")}>
                  <LocaleText verbatim>
                    {session.responses.map((r, i) => {
                      const previous =
                        i === 0 ? 0 : session.responses[i - 1].afterAnswers;
                      return (
                        <div key={i}>
                          <LocaleText verbatim>
                            {session.answers
                              .slice(previous, r.afterAnswers)
                              .map((a, j) => (
                                <article className="tutor-student" key={j}>
                                  <strong>
                                    <LocaleText>
                                      {canonical("m0764")}
                                    </LocaleText>
                                    <LocaleText>
                                      {stageLabels[a.stage]}
                                    </LocaleText>
                                  </strong>
                                  <p>
                                    <LocaleText verbatim>{a.text}</LocaleText>
                                  </p>
                                </article>
                              ))}
                          </LocaleText>
                          <article className="tutor-question">
                            <span className="eyebrow">
                              <LocaleText>
                                {r.mode === "online"
                                  ? canonical("m0765")
                                  : canonical("m0766")}
                              </LocaleText>
                            </span>
                            <p>
                              <LocaleText>
                                {questions[r.decision.questionId].text}
                              </LocaleText>
                            </p>
                            <LocaleText>
                              {r.decision.misconceptionId && (
                                <p className="caption">
                                  <LocaleText>
                                    {misconceptions[r.decision.misconceptionId]}
                                  </LocaleText>
                                </p>
                              )}
                            </LocaleText>
                            <LocaleText>
                              {r.decision.hintId && (
                                <p className="notice">
                                  <LocaleText>
                                    {hints[r.decision.hintId]}
                                  </LocaleText>
                                </p>
                              )}
                            </LocaleText>
                          </article>
                        </div>
                      );
                    })}
                  </LocaleText>
                </div>
              </LocaleAttributes>
              <label>
                <LocaleText>{canonical("m0767")}</LocaleText>
                <LocaleAttributes>
                  <textarea
                    aria-label={canonical("m0767")}
                    value={answer}
                    maxLength={2000}
                    disabled={busy}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder={canonical("m0768")}
                  />
                </LocaleAttributes>
              </label>
              <div className="actions">
                <button
                  className="button"
                  disabled={
                    busy ||
                    !answer.trim() ||
                    session.answers.length >= 30 ||
                    session.responses.length >= 50
                  }
                  onClick={() => send("reply")}
                >
                  <LocaleText>{canonical("m0769")}</LocaleText>
                </button>
                <button
                  className="button secondary"
                  disabled={
                    busy ||
                    session.hintLevel >= 3 ||
                    session.responses.length >= 50
                  }
                  onClick={() => send("hint")}
                >
                  <LocaleText>{canonical("m0770")}</LocaleText>
                </button>
                <button
                  className="text-button"
                  disabled={
                    busy ||
                    stage === "reflection" ||
                    session.responses.length >= 50 ||
                    session.answers.length >= 30 ||
                    (!answer.trim() &&
                      !session.answers.some((a) => a.stage === stage))
                  }
                  onClick={() => send("advance")}
                >
                  <LocaleText>{canonical("m0771")}</LocaleText>
                </button>
              </div>
              <LocaleText>
                {busy && (
                  <p role="status">
                    <LocaleText>{canonical("m0772")}</LocaleText>
                  </p>
                )}
              </LocaleText>
              <p className="caption">
                <LocaleText>{canonical("m0773")}</LocaleText>
              </p>
            </section>
            <aside>
              <section className="card">
                <h2>
                  <LocaleText>{canonical("m0774")}</LocaleText>
                </h2>
                <p>
                  <LocaleText>{context.objectives}</LocaleText>
                </p>
                <ul>
                  <LocaleText>
                    {context.facts.map((f) => (
                      <li key={f.id}>
                        <strong>
                          <LocaleText>{f.label}</LocaleText>
                        </strong>
                        :<LocaleText> </LocaleText>
                        <LocaleText>
                          {f.value === null
                            ? canonical("m0775")
                            : typeof f.value === "number"
                              ? Number(f.value.toPrecision(7))
                              : f.value}
                        </LocaleText>
                        <LocaleText> </LocaleText>
                        <LocaleText>{f.unit}</LocaleText>
                        <LocaleText> </LocaleText>
                        <span className="muted">
                          <LocaleText>
                            {f.basis === "theory"
                              ? canonical("m0776")
                              : canonical("m0777")}
                          </LocaleText>
                        </span>
                      </li>
                    ))}
                  </LocaleText>
                </ul>
                <details>
                  <summary>
                    <LocaleText>{canonical("m0778")}</LocaleText>
                  </summary>
                  <p>
                    <LocaleText>{context.equations.join(" · ")}</LocaleText>
                  </p>
                  <LocaleText>
                    {context.assumptions.map((a) => (
                      <p key={a} className="caption">
                        <LocaleText>{a}</LocaleText>
                      </p>
                    ))}
                  </LocaleText>
                  <LocaleText>
                    {context.references.length ? (
                      context.references.map((r) => (
                        <p key={r.id}>
                          <a
                            className="text-link"
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <LocaleText>{r.label}</LocaleText> ·{" "}
                            <LocaleText>{r.section}</LocaleText>
                          </a>
                        </p>
                      ))
                    ) : (
                      <p>
                        <LocaleText>{canonical("m0779")}</LocaleText>
                      </p>
                    )}
                  </LocaleText>
                  <Link className="text-link" href="/references">
                    <LocaleText>{canonical("m0780")}</LocaleText>
                  </Link>
                </details>
              </section>
              <section className="card">
                <h2>
                  <LocaleText>{canonical("m0781")}</LocaleText>
                </h2>
                <p className="caption">
                  <LocaleText>
                    {last.mode === "offline"
                      ? canonical("m0782")
                      : canonical("m0783")}
                  </LocaleText>
                </p>
                <LocaleText>
                  {axes.map((a, i) => (
                    <div key={a}>
                      <h3>
                        <LocaleText>
                          {
                            [
                              canonical("m0784"),
                              canonical("m0785"),
                              canonical("m0786"),
                              canonical("m0787"),
                              canonical("m0788"),
                            ][i]
                          }
                        </LocaleText>
                      </h3>
                      <p>
                        <LocaleText>
                          {feedbackText[last.decision.feedback[a]]}
                        </LocaleText>
                      </p>
                    </div>
                  ))}
                </LocaleText>
              </section>
            </aside>
          </div>
        )}
      </LocaleText>
    </>
  );
}
