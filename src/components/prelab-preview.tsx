"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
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
      setError(canonical("m0580"));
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          consent: true,
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (typeof d.csrf !== "string") throw new Error();
      setCsrf(d.csrf);
      setPassword("");
    } catch {
      setError(canonical("m0581"));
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
        headers: {
          "Content-Type": "application/json",
          "x-tutor-csrf": csrf,
        },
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
      setError(canonical("m0582"));
    } finally {
      setBusy(false);
    }
  }
  const cautions = safetyCautions(notes, analysis?.highEnergyConcern),
    guide = guidance[circuit];
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0035")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0583")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0584")}</LocaleText>
      </p>
      <LocaleAttributes>
        <ol className="upload-steps" aria-label={canonical("m0585")}>
          <li aria-current={!file ? "step" : undefined}>
            <span>1</span>
            <LocaleText>{canonical("m0586")}</LocaleText>
          </li>
          <li aria-current={file && !analysis ? "step" : undefined}>
            <span>2</span>
            <LocaleText>{canonical("m0587")}</LocaleText>
          </li>
          <li aria-current={analysis ? "step" : undefined}>
            <span>3</span>
            <LocaleText>{canonical("m0588")}</LocaleText>
          </li>
        </ol>
      </LocaleAttributes>
      <div className="notice">
        <strong>
          <LocaleText>{canonical("m0589")}</LocaleText>
        </strong>
        <p>
          <LocaleText>{canonical("m0590")}</LocaleText>
        </p>
      </div>
      <LocaleText>
        {error && (
          <LocaleAttributes>
            <p role="alert" aria-label={canonical("m0591")}>
              <LocaleText>{error}</LocaleText>
            </p>
          </LocaleAttributes>
        )}
      </LocaleText>
      <div className="grid two">
        <section className="card">
          <h2>
            <LocaleText>{canonical("m0592")}</LocaleText>
          </h2>
          <label className="upload-zone">
            <strong>
              <LocaleText>{canonical("m0593")}</LocaleText>
            </strong>
            <span>
              <LocaleText>{canonical("m0594")}</LocaleText>
            </span>
            <LocaleText>{canonical("m0595")}</LocaleText>
            <LocaleAttributes>
              <input
                aria-label={canonical("m0596")}
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={(e) => {
                  void upload(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </LocaleAttributes>
          </label>
          <p className="caption">
            <LocaleText>{canonical("m0597")}</LocaleText>
          </p>
          <LocaleText verbatim>
            {file && (
              <>
                <p>
                  <LocaleText>{canonical("m0598")}</LocaleText>
                  <LocaleText verbatim>{file.name}</LocaleText> ·{" "}
                  <LocaleText verbatim>
                    {(file.size / 1024).toFixed(1)}
                  </LocaleText>{" "}
                  KiB
                </p>
                <LocaleText>
                  {file.type.startsWith("image/") ? (
                    <figure>
                      <LocaleAttributes>
                        <img
                          className="prelab-image"
                          src={url}
                          alt={canonical("m0599")}
                        />
                      </LocaleAttributes>
                    </figure>
                  ) : (
                    <p>
                      <a
                        className="text-link"
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <LocaleText>{canonical("m0600")}</LocaleText>
                      </a>
                    </p>
                  )}
                </LocaleText>
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => {
                    setFile(null);
                    resetResult();
                  }}
                >
                  <LocaleText>{canonical("m0601")}</LocaleText>
                </button>
              </>
            )}
          </LocaleText>
          <label>
            <LocaleText>{canonical("m0602")}</LocaleText>
            <LocaleAttributes>
              <textarea
                aria-label={canonical("m0603")}
                maxLength={2000}
                disabled={busy}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  resetResult();
                }}
                placeholder={canonical("m0604")}
              />
            </LocaleAttributes>
          </label>
        </section>
        <section className="card">
          <h2>
            <LocaleText>{canonical("m0605")}</LocaleText>
          </h2>
          <p className="notice">
            <LocaleText>
              {available ? canonical("m0606") : canonical("m0607")}
            </LocaleText>
          </p>
          <LocaleText>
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
                  <LocaleText>{canonical("m0608")}</LocaleText>
                </label>
                <p className="caption">
                  <LocaleText>{canonical("m0609")}</LocaleText>
                </p>
                <LocaleText>
                  {!csrf ? (
                    <form onSubmit={login}>
                      <label>
                        <LocaleText>{canonical("m0610")}</LocaleText>
                        <LocaleAttributes>
                          <input
                            aria-label={canonical("m0611")}
                            autoComplete="username"
                            value={username}
                            maxLength={32}
                            onChange={(e) => setUsername(e.target.value)}
                          />
                        </LocaleAttributes>
                      </label>
                      <label>
                        <LocaleText>{canonical("m0612")}</LocaleText>
                        <LocaleAttributes>
                          <input
                            aria-label={canonical("m0613")}
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            maxLength={128}
                            onChange={(e) => setPassword(e.target.value)}
                          />
                        </LocaleAttributes>
                      </label>
                      <button
                        className="button secondary"
                        disabled={busy || !consent || !username || !password}
                      >
                        <LocaleText>{canonical("m0614")}</LocaleText>
                      </button>
                    </form>
                  ) : (
                    <button
                      className="button"
                      disabled={busy || !file || !consent}
                      onClick={() => void analyze()}
                    >
                      <LocaleText>{canonical("m0615")}</LocaleText>
                    </button>
                  )}
                </LocaleText>
              </>
            )}
          </LocaleText>
          <label>
            <LocaleText>{canonical("m0616")}</LocaleText>
            <LocaleAttributes>
              <select
                aria-label={canonical("m0617")}
                disabled={busy}
                value={circuit}
                onChange={(e) => {
                  setCircuit(e.target.value as CircuitId);
                  setConfirmed(false);
                }}
              >
                <LocaleText>
                  {circuitIds.map((id) => (
                    <option key={id} value={id}>
                      <LocaleText>{circuitNames[id]}</LocaleText>
                    </option>
                  ))}
                </LocaleText>
              </select>
            </LocaleAttributes>
          </label>
          <button
            className="button secondary"
            disabled={busy || !file || !notes.trim()}
            onClick={() => {
              setMode("student");
              setAnalysis({
                ...emptyExtraction(),
                circuit,
              });
              setConfirmed(false);
            }}
          >
            <LocaleText>{canonical("m0618")}</LocaleText>
          </button>
          <p className="caption">
            <LocaleText>{canonical("m0619")}</LocaleText>
          </p>
          <LocaleText>
            {busy && (
              <div className="upload-processing" role="status">
                <LocaleAttributes>
                  <progress aria-label={canonical("m0620")} />
                </LocaleAttributes>
                <p>
                  <LocaleText>{canonical("m0621")}</LocaleText>
                </p>
              </div>
            )}
          </LocaleText>
        </section>
      </div>
      <LocaleText>
        {analysis && (
          <>
            <section className="card" data-testid="prelab-summary">
              <h2>
                <LocaleText>{canonical("m0622")}</LocaleText>
              </h2>
              <strong>
                <LocaleText>
                  {mode === "online" ? canonical("m0623") : canonical("m0624")}
                </LocaleText>
              </strong>
              <p>
                <LocaleText>{canonical("m0625")}</LocaleText>
                <LocaleText>{circuitNames[analysis.circuit]}</LocaleText>
                <LocaleText>
                  {analysis.circuit !== circuit &&
                    canonical("m0626", {
                      p0: circuitNames[circuit],
                    })}
                </LocaleText>
              </p>
              <LocaleText>
                {mode === "online" && (
                  <>
                    <p>
                      <LocaleText>{canonical("m0627")}</LocaleText>
                      <LocaleText> </LocaleText>
                      <LocaleText>
                        {analysis.components
                          .map((c) => componentNames[c])
                          .join(" · ") || canonical("m0628")}
                      </LocaleText>
                    </p>
                    <p>
                      <LocaleText>{canonical("m0629")}</LocaleText>
                      <LocaleText> </LocaleText>
                      <LocaleText>
                        {analysis.visibleValues.join(" · ") ||
                          canonical("m0630")}
                      </LocaleText>
                      <LocaleText> </LocaleText>
                      <LocaleText>{canonical("m0631")}</LocaleText>
                    </p>
                    <p>
                      <LocaleText>{canonical("m0632")}</LocaleText>
                      <LocaleText> </LocaleText>
                      <LocaleText>
                        {(["input", "output", "ground"] as const)
                          .map(
                            (r) =>
                              `${r === "input" ? canonical("m0327") : r === "output" ? canonical("m0328") : canonical("m0633")}: ${analysis.nodes[r] ? canonical("m0634") : canonical("m0409")}`,
                          )
                          .join(" · ")}
                      </LocaleText>
                    </p>
                  </>
                )}
              </LocaleText>
              <p>
                <LocaleText>
                  {analysis.ambiguous ? canonical("m0635") : canonical("m0636")}
                </LocaleText>
                <LocaleText> </LocaleText>
                <LocaleText>{canonical("m0637")}</LocaleText>
              </p>
              <h3>
                <LocaleText>{canonical("m0638")}</LocaleText>
              </h3>
              <ul>
                <LocaleText>
                  {Array.from(
                    new Set([
                      ...analysis.questions,
                      "topology",
                      "values",
                      "reference",
                      ...(circuit === "led-resistor"
                        ? ["polarity" as const]
                        : []),
                      "rails",
                      "energy",
                    ] as const),
                  ).map((q) => (
                    <li key={q}>
                      <LocaleText>{questionBank[q]}</LocaleText>
                    </li>
                  ))}
                </LocaleText>
              </ul>
              <label className="option">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                <LocaleText>{canonical("m0639")}</LocaleText>
              </label>
            </section>
            <section className="card">
              <h2>
                <LocaleText>{canonical("m0640")}</LocaleText>
              </h2>
              <p>
                <LocaleText>{guide.behavior}</LocaleText>
              </p>
              <p>
                <LocaleText>{guide.equations.join(" · ")}</LocaleText>
              </p>
              <h3>
                <LocaleText>{canonical("m0641")}</LocaleText>
              </h3>
              <p>
                <LocaleText>
                  {guide.equipment.join(" · ") || canonical("m0642")}
                </LocaleText>
              </p>
              <h3>
                <LocaleText>{canonical("m0643")}</LocaleText>
              </h3>
              <ul>
                <LocaleText>
                  {guide.points.map((p) => (
                    <li key={p}>
                      <LocaleText>{p}</LocaleText>
                    </li>
                  ))}
                </LocaleText>
              </ul>
              <p className="caption">
                <LocaleText>{canonical("m0644")}</LocaleText>
              </p>
            </section>
            <section className="card">
              <h2>
                <LocaleText>{canonical("m0645")}</LocaleText>
              </h2>
              <strong>
                <LocaleText>
                  {cautions.instructor
                    ? canonical("m0646")
                    : canonical("m0647")}
                </LocaleText>
              </strong>
              <ul>
                <LocaleText>
                  {cautions.messages.map((m) => (
                    <li key={m}>
                      <LocaleText>{m}</LocaleText>
                    </li>
                  ))}
                </LocaleText>
              </ul>
              <Link className="text-link" href="/safety/prelab">
                <LocaleText>{canonical("m0069")}</LocaleText>
              </Link>
            </section>
            <LocaleText>
              {confirmed && !cautions.instructor && circuit !== "unknown" && (
                <section className="card">
                  <h2>
                    <LocaleText>{canonical("m0648")}</LocaleText>
                  </h2>
                  <LocaleText>
                    {circuit === "rc-low-pass" ? (
                      <>
                        <p>
                          <Link className="button" href="/lab/breadboard">
                            {" "}
                            <LocaleText>{canonical("qa0036")}</LocaleText>{" "}
                          </Link>
                        </p>
                        <Link
                          className="button"
                          href="/lab/experiments/rc-low-pass"
                        >
                          <LocaleText>{canonical("m0649")}</LocaleText>
                        </Link>
                      </>
                    ) : circuit === "dc-load" ? (
                      <Link
                        className="button"
                        href="/lab/experiments/dc-ohms-law"
                      >
                        <LocaleText>{canonical("m0650")}</LocaleText>
                      </Link>
                    ) : (
                      <p>
                        <LocaleText>{canonical("m0651")}</LocaleText>
                      </p>
                    )}
                  </LocaleText>
                  <p>
                    <Link className="text-link" href="/reflection/tutor">
                      <LocaleText>{canonical("m0652")}</LocaleText>
                    </Link>
                  </p>
                  <p className="caption">
                    <LocaleText>{canonical("m0653")}</LocaleText>
                  </p>
                </section>
              )}
            </LocaleText>
          </>
        )}
      </LocaleText>
    </>
  );
}
