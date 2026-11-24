"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  circuitIds,
  circuitNames,
  componentNames,
  emptyExtraction,
  extractionSchema,
  guidance,
  MAX_FILE_BYTES,
  questionBank,
  safetyCautions,
  type CircuitId,
  type Extraction,
} from "@/lib/prelab/model";
export function PrelabPreview() {
  const [file, setFile] = useState<File | null>(null),
    [url, setUrl] = useState(""),
    [notes, setNotes] = useState("");
  const [analysis, setAnalysis] = useState<Extraction | null>(null),
    [mode, setMode] = useState<"student" | "online">("student"),
    [error, setError] = useState(""),
    [available, setAvailable] = useState(false),
    [consent, setConsent] = useState(false),
    [busy, setBusy] = useState(false);
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [csrf, setCsrf] = useState(""),
    [circuit, setCircuit] = useState<CircuitId>("unknown"),
    [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    fetch("/api/tutor/session")
      .then((r) => r.json())
      .then((d) => setAvailable(d.onlineAvailable === true))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const objectURL = URL.createObjectURL(file);
    setUrl(objectURL);
    return () => URL.revokeObjectURL(objectURL);
  }, [file]);
  function resetResult() {
    setAnalysis(null);
    setConfirmed(false);
  }
  async function upload(selected: File | null) {
    resetResult();
    setError("");
    setFile(null);
    if (!selected) return;
    if (
      !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
        selected.type,
      ) ||
      selected.size === 0 ||
      selected.size > MAX_FILE_BYTES ||
      selected.name.length > 180
    ) {
      setError(
        "PDF·PNG·JPEG·WebP 파일을 2 MiB 이하로 선택하세요. SVG·빈 파일은 지원하지 않습니다.",
      );
      return;
    }
    setFile(selected);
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
        body: JSON.stringify({ username, password, consent: true }),
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (typeof d.csrf !== "string") throw new Error();
      setCsrf(d.csrf);
      setPassword("");
    } catch {
      setError(
        "인증하지 못했습니다. 발급받은 학습 계정과 요청 제한을 확인하세요. 직접 관찰 모드는 계속 사용할 수 있습니다.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function analyze() {
    if (!file || !csrf || !consent) return;
    setBusy(true);
    setError("");
    resetResult();
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const r = await fetch("/api/tutor/prelab", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-tutor-csrf": csrf },
        body: JSON.stringify({
          name: file.name,
          mime: file.type,
          data,
          notes,
          consent: true,
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      const extracted = extractionSchema.parse(d.extraction);
      if (d.mode !== "online") throw new Error();
      setAnalysis(extracted);
      setCircuit(extracted.circuit);
      setMode("online");
    } catch {
      setError(
        "AI 분석을 완료하지 못했습니다. 파일·인증·요청 제한·API 설정을 확인하세요. 추출 결과를 만들지 않았습니다. 직접 관찰 정보를 입력해 계속할 수 있습니다.",
      );
    } finally {
      setBusy(false);
    }
  }
  const cautions = safetyCautions(notes, analysis?.highEnergyConcern),
    guide = guidance[circuit];
  return (
    <>
      <div className="page-label">PRE-LAB PREVIEW</div>
      <h1>만들기 전에, 회로의 의미부터.</h1>
      <p className="lead">
        PDF·회로도·브레드보드 사진에서 보이는 정보와 추정을 나누고, 실험 전
        질문을 준비합니다.
      </p>
      <ol className="upload-steps" aria-label="자료 검토 순서">
        <li aria-current={!file ? "step" : undefined}>
          <span>1</span>자료 선택
        </li>
        <li aria-current={file && !analysis ? "step" : undefined}>
          <span>2</span>관찰·추정 비교
        </li>
        <li aria-current={analysis ? "step" : undefined}>
          <span>3</span>질문 확인 후 가상 학습
        </li>
      </ol>
      <div className="notice">
        <strong>교육용 사전 검토 · 안전 검사나 실험 허가가 아닙니다</strong>
        <p>
          흐린 이미지·복잡한 회로·숨겨진 연결은 확인할 수 없습니다. 실제
          측정값·장비 정격·보호 성능을 사진에서 만들어내지 않습니다. 아래
          측정점은 가상 개념 안내이며 실제 활선 측정 지침이 아닙니다.
        </p>
      </div>
      {error && (
        <p role="alert" aria-label="사전 검토 안내">
          {error}
        </p>
      )}
      <div className="grid two">
        <section className="card">
          <h2>1. 자료 올리기</h2>
          <label className="upload-zone">
            <strong>회로 자료를 선택하세요</strong>
            <span>PDF · 회로도 이미지 · 브레드보드 사진</span>
            회로 PDF 또는 이미지
            <input
              aria-label="회로 파일"
              type="file"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              disabled={busy}
              onChange={(e) => {
                void upload(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
          </label>
          <p className="caption">
            최대 2 MiB · 단순 회로 하나가 보이는 자료를 사용하세요. PDF는 첫
            페이지 분석을 요청하며 원본 문서 전체가 전송됩니다. 암호화·복잡한
            다중 페이지 자료는 지원하지 않습니다. 파일은 서버에 보관하지
            않습니다.
          </p>
          {file && (
            <>
              <p>
                선택한 자료: {file.name} · {(file.size / 1024).toFixed(1)} KiB
              </p>
              {file.type.startsWith("image/") ? (
                <figure>
                  <img
                    className="prelab-image"
                    src={url}
                    alt="사용자가 업로드한 회로 자료 · 분석 결과 아님"
                  />
                </figure>
              ) : (
                <p>
                  <a
                    className="text-link"
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    선택한 PDF를 브라우저에서 열기 ↗
                  </a>
                </p>
              )}
              <button
                className="text-button"
                disabled={busy}
                onClick={() => {
                  setFile(null);
                  resetResult();
                }}
              >
                자료 제거
              </button>
            </>
          )}
          <label>
            관찰·불명확한 점
            <textarea
              aria-label="회로 관찰 메모"
              maxLength={2000}
              disabled={busy}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                resetResult();
              }}
              placeholder="보이는 소자, 전원 종류, 읽기 어려운 값, 궁금한 연결을 적으세요. 개인정보·비공개 문서는 올리지 마세요."
            />
          </label>
        </section>
        <section className="card">
          <h2>2. 분석 방식 선택</h2>
          <p className="notice">
            {available
              ? "온라인 AI 시각 추정은 인증·전송 동의 후 사용할 수 있습니다."
              : "오프라인 직접 관찰 모드 · 자동 이미지/PDF 추출은 실행되지 않습니다."}
          </p>
          {available && (
            <>
              <label className="option">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (!e.target.checked) setCsrf("");
                  }}
                />
                선택한 파일 전체와 메모를 외부 OpenAI API로 전송하는 데
                동의합니다.
              </label>
              <p className="caption">
                제공자 데이터 처리 정책이 적용됩니다. API 키·비밀번호는 분석
                문맥에 포함하지 않습니다.
              </p>
              {!csrf ? (
                <form onSubmit={login}>
                  <label>
                    학습 계정
                    <input
                      aria-label="미리보기 학습 계정"
                      autoComplete="username"
                      value={username}
                      maxLength={32}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </label>
                  <label>
                    비밀번호
                    <input
                      aria-label="미리보기 비밀번호"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      maxLength={128}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </label>
                  <button
                    className="button secondary"
                    disabled={busy || !consent || !username || !password}
                  >
                    미리보기 인증
                  </button>
                </form>
              ) : (
                <button
                  className="button"
                  disabled={busy || !file || !consent}
                  onClick={() => void analyze()}
                >
                  AI로 보이는 정보 추출
                </button>
              )}
            </>
          )}
          <label>
            학생이 확인·추정한 회로 유형
            <select
              aria-label="회로 유형"
              disabled={busy}
              value={circuit}
              onChange={(e) => {
                setCircuit(e.target.value as CircuitId);
                setConfirmed(false);
              }}
            >
              {circuitIds.map((id) => (
                <option key={id} value={id}>
                  {circuitNames[id]}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button secondary"
            disabled={busy || !file || !notes.trim()}
            onClick={() => {
              setMode("student");
              setAnalysis({ ...emptyExtraction(), circuit });
              setConfirmed(false);
            }}
          >
            직접 관찰 내용으로 안내 보기
          </button>
          <p className="caption">
            직접 관찰 모드의 회로 유형은 학생 입력입니다. 자동 인식·검증 결과로
            표시하지 않습니다.
          </p>
          {busy && (
            <div className="upload-processing" role="status">
              <progress aria-label="인증 또는 분석 요청 처리 중" />
              <p>
                자료와 요청을 처리하고 있습니다… 예상 진행률은 표시하지
                않습니다.
              </p>
            </div>
          )}
        </section>
      </div>
      {analysis && (
        <>
          <section className="card" data-testid="prelab-summary">
            <h2>3. 회로 요약과 불확실성</h2>
            <strong>
              {mode === "online"
                ? "온라인 AI 시각 추정 · 검증되지 않음"
                : "학생 직접 관찰 · AI 분석 아님"}
            </strong>
            <p>
              후보: {circuitNames[analysis.circuit]}
              {analysis.circuit !== circuit &&
                ` · 학생 수정 후보: ${circuitNames[circuit]}`}
            </p>
            {mode === "online" && (
              <>
                <p>
                  소자 후보:{" "}
                  {analysis.components
                    .map((c) => componentNames[c])
                    .join(" · ") || "식별 근거 부족"}
                </p>
                <p>
                  읽힌 값 후보:{" "}
                  {analysis.visibleValues.join(" · ") ||
                    "확실하게 읽힌 값 없음"}{" "}
                  · 정격이나 측정값이 아닙니다.
                </p>
                <p>
                  노드 표시 후보:{" "}
                  {(["input", "output", "ground"] as const)
                    .map(
                      (r) =>
                        `${r === "input" ? "입력" : r === "output" ? "출력" : "기준"}: ${analysis.nodes[r] ? "후보 표시 있음" : "미확인"}`,
                    )
                    .join(" · ")}
                </p>
              </>
            )}
            <p>
              {analysis.ambiguous
                ? "연결·값에 불확실성이 있습니다. 추가 확인 없이 회로를 단정하지 마세요."
                : "단순 회로 후보로 추정했지만 실제 도통·극성·정격은 검증하지 않았습니다."}{" "}
              사진의 레일 색·교차선·부품 외형만으로 연결을 확정할 수 없습니다.
            </p>
            <h3>학생이 보충할 질문</h3>
            <ul>
              {Array.from(
                new Set([
                  ...analysis.questions,
                  "topology",
                  "values",
                  "reference",
                  ...(circuit === "led-resistor" ? ["polarity" as const] : []),
                  "rails",
                  "energy",
                ] as const),
              ).map((q) => (
                <li key={q}>{questionBank[q]}</li>
              ))}
            </ul>
            <label className="option">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              자료와 질문을 비교했습니다. 아래 내용은 선택한 회로 구조가 맞다는
              가정의 교육 안내임을 이해합니다.
            </label>
          </section>
          <section className="card">
            <h2>4. 예상 동작 · 고정된 교육 모델</h2>
            <p>{guide.behavior}</p>
            <p>{guide.equations.join(" · ")}</p>
            <h3>필요한 계측기 후보</h3>
            <p>
              {guide.equipment.join(" · ") ||
                "회로와 전원 정보를 먼저 확인하세요."}
            </p>
            <h3>가상 측정점 후보</h3>
            <ul>
              {guide.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="caption">
              업로드 값으로 시뮬레이션을 실행하거나 실측값을 생성하지
              않았습니다. 수치 계산은 가상 실험에서 학생이 조건을 확인한 뒤
              수행합니다.
            </p>
          </section>
          <section className="card">
            <h2>5. 실험 전 주의사항 · 결정론적 규칙</h2>
            <strong>
              {cautions.instructor ? "강사 검토 필요" : "추가 정보 확인 필요"}
            </strong>
            <ul>
              {cautions.messages.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <Link className="text-link" href="/safety/prelab">
              실험 전 학습 체크리스트 →
            </Link>
          </section>
          {confirmed && !cautions.instructor && circuit !== "unknown" && (
            <section className="card">
              <h2>6. 가상 학습으로 이어가기</h2>
              {circuit === "rc-low-pass" ? (
                <>
                  <p>
                    <Link className="button" href="/lab/breadboard">
                      RC Breadboard Tutor →
                    </Link>
                  </p>
                  <Link className="button" href="/lab/experiments/rc-low-pass">
                    RC 가상 실험에서 조건 확인 →
                  </Link>
                </>
              ) : circuit === "dc-load" ? (
                <Link className="button" href="/lab/experiments/dc-ohms-law">
                  DC 가상 실험에서 조건 확인 →
                </Link>
              ) : (
                <p>
                  분압기·LED 회로는 예상 동작 안내를 제공합니다. 전용 가상
                  시뮬레이터는 아직 구현하지 않았습니다.
                </p>
              )}
              <p>
                <Link className="text-link" href="/reflection/tutor">
                  실제로 실행한 가상 실험 기록으로 성찰하기 →
                </Link>
              </p>
              <p className="caption">
                업로드 추정은 검증된 실험 문맥으로 전달하지 않습니다. 성찰
                튜터는 가상 실험 실행 기록을 사용합니다.
              </p>
            </section>
          )}
        </>
      )}
    </>
  );
}
