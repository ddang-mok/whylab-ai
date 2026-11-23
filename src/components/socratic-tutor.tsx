"use client";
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
      if (restored.rejected)
        setError(
          "일부 튜터 기록을 복원하지 못했습니다. 정상 기록은 복원했으며 원본 저장값은 아직 변경하지 않았습니다. 기록을 추가·수정·삭제하면 복원된 기록만 저장됩니다.",
        );
      setSessions(saved);
      setSelected(saved[0]?.id ?? "");
    } catch {
      setError("기록을 읽을 수 없습니다. 실험을 실행한 뒤 다시 방문하세요.");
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
        setError(
          "튜터 기록을 로컬에 저장하지 못했습니다. 저장 공간과 권한을 확인하세요.",
        );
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, consent }),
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
      setError(
        "온라인 인증을 완료하지 못했습니다. 발급받은 학습 계정과 요청 제한을 확인하세요. 오프라인 연습은 계속 사용할 수 있습니다.",
      );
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
      context: session.context,
      stage,
      intent,
      hintLevel: session.hintLevel,
      answers,
    };
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      setError(
        "문맥이나 대화 길이를 확인하세요. 새 세션에서 이어갈 수 있습니다.",
      );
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
          headers: { "Content-Type": "application/json", "x-tutor-csrf": csrf },
          body: JSON.stringify(req),
          signal: AbortSignal.timeout(20000),
        });
        if (!result.ok) {
          setError(
            result.status === 429
              ? "요청 제한에 도달했습니다. 잠시 후 다시 인증하거나 오프라인으로 연습하세요."
              : "온라인 요청이 완료되지 않아 이번 질문은 오프라인 연습으로 제공합니다.",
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
          setError(
            "API 오류·제한 또는 출력 검증 실패로 오프라인 연습을 제공합니다. 실제 AI 응답이 아닙니다.",
          );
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
      setError(
        (v) =>
          v || "온라인 API를 사용할 수 없어 오프라인 연습으로 전환했습니다.",
      );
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
                { ...response, afterAnswers: answers.length },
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
  if (!ready) return <p role="status">실험과 튜터 기록을 불러오는 중…</p>;
  return (
    <>
      <div className="page-label">WHYLAB AI / SOCRATIC REFLECTION</div>
      <h1>관찰에서 ‘왜’로, 한 질문씩.</h1>
      <p className="lead">
        실행한 실험·통제 조사에 연결해 근거를 확인합니다. 완성된 토론 보고서나
        권위 있는 성적을 생성하지 않습니다.
      </p>
      <div className="notice" data-testid="tutor-mode">
        <strong>
          {online
            ? "온라인 AI 모드 · 다음 요청에 OpenAI 사용"
            : "오프라인 연습 · 실제 AI 응답 아님"}
        </strong>
        <p>
          {available
            ? "온라인 기능은 인증과 전송 동의 후 선택할 수 있습니다."
            : "현재 서버의 온라인 인증·API 설정을 사용할 수 없어 정해진 한국어 연습 질문을 제공합니다."}
        </p>
      </div>
      {error && (
        <p role="alert" aria-label="튜터 안내">
          {error}
        </p>
      )}
      <section className="card">
        <h2>실제 가상 실험 기록 선택</h2>
        {sources.length ? (
          <>
            <label>
              연결할 실험·조사
              <select
                aria-label="연결할 실험·조사"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              >
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="button"
              disabled={busy || sessions.length >= 20}
              onClick={create}
            >
              이 기록으로 새 튜터 세션
            </button>
          </>
        ) : (
          <p>
            실행한 실험이나 조사 기록이 없습니다.{" "}
            <Link className="text-link" href="/lab/experiments">
              먼저 가상 실험 실행하기 →
            </Link>
          </p>
        )}
        <p className="caption">
          세션 시작 시점의 실행 조건·예측·관찰을 고정합니다. 실험을 바꾼 뒤에는
          새 세션을 만드세요. 조사 문맥은 최대 스무 번의 시험 기록을 지원하며 더
          긴 원본 기록은 변경하지 않습니다. 최대 스무 개의 튜터 세션을
          저장합니다.
        </p>
      </section>
      {available && (
        <section className="card">
          <h2>선택 사항: 온라인 AI 연결</h2>
          <label className="option">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (!e.target.checked) setOnline(false);
              }}
            />
            선택한 실험 조건·예측·가설·대화가 외부 OpenAI API로 전송됨을
            이해하고 동의합니다.
          </label>
          <p className="caption">
            민감한 개인정보를 입력하지 마세요. 제공자의 데이터 처리 정책이
            적용되며 AI 피드백은 학업 성적이 아닙니다. API 키는 브라우저에
            전달되지 않습니다.
          </p>
          {online ? (
            <button
              className="button secondary"
              onClick={() => setOnline(false)}
            >
              오프라인 연습으로 전환
            </button>
          ) : (
            <form onSubmit={login}>
              <label>
                학습 계정
                <input
                  aria-label="학습 계정"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={32}
                />
              </label>
              <label>
                학습 계정 비밀번호
                <input
                  aria-label="학습 계정 비밀번호"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  maxLength={128}
                />
              </label>
              <button
                className="button"
                disabled={!consent || !username || !password || busy}
              >
                인증하고 온라인 모드 선택
              </button>
            </form>
          )}
        </section>
      )}
      {sessions.length > 0 && (
        <section className="card">
          <label>
            이전 튜터 세션
            <select
              aria-label="이전 튜터 세션"
              disabled={busy}
              value={selected}
              onChange={(e) => {
                setSelected(e.target.value);
                setAnswer("");
                setError("");
              }}
            >
              {sessions.map((s, i) => (
                <option key={s.id} value={s.id}>
                  {i + 1}. {s.title}
                </option>
              ))}
            </select>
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
            선택한 튜터 기록 삭제
          </button>
        </section>
      )}
      {session && context && last && (
        <div className="grid two">
          <section className="card tutor-dialog">
            <h2>
              {session.title} · {stageLabels[stage]}
            </h2>
            <p className="caption">
              현재 사고 단계: {stages.map((s) => stageLabels[s]).join(" → ")}
            </p>
            <div aria-label="튜터 대화 기록">
              {session.responses.map((r, i) => {
                const previous =
                  i === 0 ? 0 : session.responses[i - 1].afterAnswers;
                return (
                  <div key={i}>
                    {session.answers
                      .slice(previous, r.afterAnswers)
                      .map((a, j) => (
                        <article className="tutor-student" key={j}>
                          <strong>학생 · {stageLabels[a.stage]}</strong>
                          <p>{a.text}</p>
                        </article>
                      ))}
                    <article className="tutor-question">
                      <span className="eyebrow">
                        {r.mode === "online"
                          ? "온라인 AI가 선택한 질문"
                          : "오프라인 연습 질문 · 실제 AI 아님"}
                      </span>
                      <p>{questions[r.decision.questionId].text}</p>
                      {r.decision.misconceptionId && (
                        <p className="caption">
                          {misconceptions[r.decision.misconceptionId]}
                        </p>
                      )}
                      {r.decision.hintId && (
                        <p className="notice">{hints[r.decision.hintId]}</p>
                      )}
                    </article>
                  </div>
                );
              })}
            </div>
            <label>
              나의 답변
              <textarea
                aria-label="나의 답변"
                value={answer}
                maxLength={2000}
                disabled={busy}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="관찰과 해석을 구분해 적어 보세요."
              />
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
                답변하고 질문 이어가기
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
                단계별 힌트 요청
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
                다음 사고 단계 →
              </button>
            </div>
            {busy && <p role="status">질문을 준비하고 있습니다…</p>}
            <p className="caption">
              답변은 최대 서른 개, 질문은 최대 쉰 개입니다. 온라인 오류 시 이번
              응답의 모드를 별도로 표시합니다. 완성된 보고서를 대신 작성하지
              않습니다.
            </p>
          </section>
          <aside>
            <section className="card">
              <h2>근거 카드 · 시뮬레이션/이론</h2>
              <p>{context.objectives}</p>
              <ul>
                {context.facts.map((f) => (
                  <li key={f.id}>
                    <strong>{f.label}</strong>:{" "}
                    {f.value === null
                      ? "측정 차단 / 정보 없음"
                      : typeof f.value === "number"
                        ? Number(f.value.toPrecision(7))
                        : f.value}{" "}
                    {f.unit}{" "}
                    <span className="muted">
                      {f.basis === "theory" ? "이론" : "시뮬레이션"}
                    </span>
                  </li>
                ))}
              </ul>
              <details>
                <summary>공식·가정·출처</summary>
                <p>{context.equations.join(" · ")}</p>
                {context.assumptions.map((a) => (
                  <p key={a} className="caption">
                    {a}
                  </p>
                ))}
                {context.references.length ? (
                  context.references.map((r) => (
                    <p key={r.id}>
                      <a
                        className="text-link"
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {r.label} · {r.section}
                      </a>
                    </p>
                  ))
                ) : (
                  <p>
                    이 문맥의 모델별 공식 검증 출처가 없습니다. 미검증 기능이나
                    사양을 단정하지 않습니다.
                  </p>
                )}
                <Link className="text-link" href="/references">
                  기술 검증 상태 보기 →
                </Link>
              </details>
            </section>
            <section className="card">
              <h2>형성 피드백 · 성적 아님</h2>
              <p className="caption">
                {last.mode === "offline"
                  ? "고정된 연습 안내이며 AI 평가가 아닙니다."
                  : "AI가 선택한 대화 안내이며 권위 있는 학업 평가가 아닙니다."}
              </p>
              {axes.map((a, i) => (
                <div key={a}>
                  <h3>
                    {
                      [
                        "관찰 정확성",
                        "이론 이해",
                        "가설의 검증 가능성",
                        "근거의 질",
                        "성찰의 깊이",
                      ][i]
                    }
                  </h3>
                  <p>{feedbackText[last.decision.feedback[a]]}</p>
                </div>
              ))}
            </section>
          </aside>
        </div>
      )}
    </>
  );
}
