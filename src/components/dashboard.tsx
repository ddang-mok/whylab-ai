"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CircuitBoard,
  FileUp,
  RotateCcw,
  FlaskConical,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { useLearning } from "./learning-provider";
import { learningOverview } from "@/lib/learning/journey";
import { safetyLessons, moduleRegistry } from "@/lib/registry";
import { GuidancePanel } from "./learning-guidance";
import { LearningJourney } from "./learning-journey";
export function Dashboard() {
  const { state, ready } = useLearning();
  const [overview, setOverview] = useState<ReturnType<
    typeof learningOverview
  > | null>(null);
  useEffect(() => {
    if (ready)
      setOverview(
        learningOverview(state, {
          getItem: (key) => localStorage.getItem(key),
        }),
      );
  }, [state, ready]);
  if (!ready || !overview)
    return (
      <p role="status">
        <LocaleText>{canonical("m0143")}</LocaleText>
      </p>
    );
  const count = overview.lessons + overview.completed;
  return (
    <>
      <div className="task-entry-grid">
        {([
          ["/prelab", "u_upload", "u_upload_desc", FileUp],
          ["/lab/experiments/rc-low-pass", "u_practice", "u_practice_desc", CircuitBoard],
          [overview.resume?.href ?? overview.next.href, "u_continue", null, RotateCcw],
        ] as const).map(([href, title, description, Icon]) => {
          return <Link className="card task-entry" href={href} key={title}>
            <Icon size={24} aria-hidden="true" />
            <h2><LocaleText>{canonical(title)}</LocaleText></h2>
            <p><LocaleText>{description ? canonical(description) : overview.resume?.description ?? canonical("u_no_activity")}</LocaleText></p>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>;
        })}
      </div>
      <p><Link className="text-link" href="/memory"><LocaleText>{canonical("mem_title")}</LocaleText></Link></p>
      <GuidancePanel />
      <section className="continue-card" aria-labelledby="continue-title">
        <div>
          <span className="eyebrow">
            <LocaleText>{canonical("m0144")}</LocaleText>
          </span>
          <h2 id="continue-title">
            <LocaleText>{overview.next.title}</LocaleText>
          </h2>
          <p>
            <LocaleText>{overview.next.description}</LocaleText>
          </p>
          <Link className="button" href={overview.next.href}>
            <LocaleText>{overview.next.action}</LocaleText>
            <ArrowRight size={17} />
          </Link>
        </div>
        <div className="continue-art" aria-hidden="true">
          <FlaskConical size={52} />
          <span>
            <LocaleText>{canonical("m0145")}</LocaleText>
          </span>
          <div className="continue-wave">∿∿∿</div>
        </div>
      </section>
      <LocaleAttributes>
        <section aria-label={canonical("m0150")}>
          <div className="section-head">
            <h2>
              <LocaleText>{canonical("m0151")}</LocaleText>
            </h2>
            <span className="muted">
              <LocaleText>{canonical("m0152")}</LocaleText>
            </span>
          </div>
          <div className="stats student-stats">
            <div className="card">
              <ShieldCheck size={20} />
              <span className="eyebrow">
                <LocaleText>{canonical("m0153")}</LocaleText>
              </span>
              <strong>
                <LocaleText>{overview.lessons}</LocaleText>
                <small>
                  {" "}
                  / <LocaleText>{safetyLessons.length}</LocaleText>
                </small>
              </strong>
              <p>
                <LocaleText>{canonical("m0154")}</LocaleText>
              </p>
            </div>
            <div className="card">
              <FlaskConical size={20} />
              <span className="eyebrow">
                <LocaleText>{canonical("m0155")}</LocaleText>
              </span>
              <strong>
                <LocaleText>{overview.recordedRuns.length}</LocaleText>
                <small> / 2</small>
              </strong>
              <p>
                <LocaleText>{canonical("m0156")}</LocaleText>
              </p>
            </div>
            <div className="card">
              <BookOpen size={20} />
              <span className="eyebrow">
                <LocaleText>{canonical("m0157")}</LocaleText>
              </span>
              <strong>
                <LocaleText>{state.reflections.length}</LocaleText>
                <small>
                  <LocaleText>{canonical("m0158")}</LocaleText>
                </small>
              </strong>
              <p>
                <LocaleText>{canonical("m0159")}</LocaleText>
              </p>
            </div>
          </div>
          <div className="progress-summary">
            <label htmlFor="learning-progress">
              <LocaleText>{canonical("m0160")}</LocaleText>
              <LocaleText>{count}</LocaleText> /{" "}
              <LocaleText>{safetyLessons.length + 3}</LocaleText>
            </label>
            <progress
              id="learning-progress"
              value={count}
              max={safetyLessons.length + 3}
            />
            <p className="caption">
              <LocaleText>{canonical("m0161")}</LocaleText>
            </p>
          </div>
        </section>
      </LocaleAttributes>
      <LearningJourney />
      <details className="tool-directory">
        <summary><LocaleText>{canonical("u_more")}</LocaleText></summary>
        <section>
        <div className="section-head">
          <h2>
            <LocaleText>{canonical("m0162")}</LocaleText>
          </h2>
          <Link className="text-link" href="/reflection">
            <LocaleText>{canonical("m0163")}</LocaleText>
          </Link>
        </div>
        <div className="grid three module-cards">
          <LocaleText>
            {moduleRegistry.map((m) => (
              <Link className="card" href={m.href} key={m.id}>
                <span className="eyebrow">
                  <LocaleText>
                    {m.id === "electrical-safety"
                      ? canonical("m0164")
                      : m.id === "prelab-preview"
                        ? canonical("m0165")
                        : canonical("m0166")}
                  </LocaleText>
                </span>
                <h3>
                  <LocaleText>{m.title}</LocaleText>
                </h3>
                <p>
                  <LocaleText>
                    {m.id === "electrical-safety"
                      ? canonical("m0167", {
                          p0: overview.lessons,
                        })
                      : m.id === "dc-resistor"
                        ? canonical("m0168")
                        : m.id === "breadboard-tutor"
                          ? canonical("m0169")
                          : m.id === "prelab-preview"
                            ? canonical("m0170")
                            : canonical("m0171")}
                  </LocaleText>
                </p>
                <span className="text-link">
                  <LocaleText>{canonical("m0172")}</LocaleText>
                </span>
              </Link>
            ))}
          </LocaleText>
        </div>
      </section>
      </details>
      <LocaleText>
        {overview.recordedRuns.length > 0 && (
          <section>
            <h2>
              <LocaleText>{canonical("m0173")}</LocaleText>
            </h2>
            <div className="grid two">
              <LocaleText>
                {overview.recordedRuns.map((e) => (
                  <Link
                    className="card"
                    href={`/lab/experiments/${e.id}`}
                    key={e.id}
                  >
                    <span className="pill">
                      <LocaleText>{canonical("m0174")}</LocaleText>
                    </span>
                    <h3>
                      <LocaleText>{e.title}</LocaleText>
                    </h3>
                    <p>
                      <LocaleText>
                        {e.state.saved
                          ? canonical("m0175")
                          : canonical("m0176")}
                      </LocaleText>
                    </p>
                    <span className="text-link">
                      <LocaleText>{canonical("m0177")}</LocaleText>
                    </span>
                  </Link>
                ))}
              </LocaleText>
            </div>
          </section>
        )}
      </LocaleText>
      <section>
        <h2>
          <LocaleText>{canonical("m0178")}</LocaleText>
        </h2>
        <LocaleText verbatim>
          {state.reflections.length ? (
            state.reflections.slice(0, 3).map((s) => (
              <article className="card" key={s.id}>
                <span className="eyebrow">
                  <LocaleText>{canonical("m0179")}</LocaleText>
                </span>
                <h3>
                  <LocaleText verbatim>{s.hypothesis}</LocaleText>
                </h3>
                <p>
                  <LocaleText verbatim>{s.conclusion}</LocaleText>
                </p>
                <Link href="/reflection" className="text-link">
                  <LocaleText>{canonical("m0180")}</LocaleText>
                </Link>
              </article>
            ))
          ) : (
            <div className="empty">
              <LocaleText>{canonical("m0181")}</LocaleText>
              <Link href="/reflection">
                <LocaleText>{canonical("m0182")}</LocaleText>
              </Link>
            </div>
          )}
        </LocaleText>
      </section>
    </>
  );
}
