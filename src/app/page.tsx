import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Activity,
  Gauge,
  Waves,
  Zap,
} from "lucide-react";
import { Waveform } from "@/components/waveform";
import { instruments } from "@/lib/registry";
import { ko } from "@/lib/i18n/ko";
const icons = [Zap, Activity, Gauge, Waves];
export default function Home() {
  return (
    <>
      <div className="page-label">WHYLAB AI / INTERACTIVE LEARNING</div>
      <section className="hero">
        <div>
          <span className="eyebrow">호기심을, 과학적 이해로.</span>
          <h1>
            측정을 넘어,
            <br />
            <em>‘왜’를 이해하는 실험.</em>
          </h1>
          <p className="tagline">Don't Just Measure. Understand Why.</p>
          <p className="lead">
            값을 읽는 것과 원리를 아는 것은 다릅니다.
            <br />
            예측하고, 관찰하고, 근거로 설명하는
            <br />
            나만의 실험 학습을 시작하세요.
          </p>
          <div className="actions">
            <Link className="button" href="/dashboard">
              학습 시작하기 <ArrowRight size={17} />
            </Link>
            <a className="text-link" href="#learning">
              학습 여정 살펴보기 ↓
            </a>
          </div>
          <p className="caption">전기·전자공학 · 브라우저 기반 개념 실험</p>
        </div>
        <Waveform />
      </section>
      <section id="learning">
        <div className="section-head">
          <div>
            <span className="eyebrow">THE LEARNING LOOP</span>
            <h2>결과보다 중요한, 이해의 과정</h2>
          </div>
          <span className="muted">다섯 단계로 연결되는 학습</span>
        </div>
        <ol className="steps">
          {ko.steps.map((s, i) => (
            <li key={s}>
              <span>0{i + 1}</span>
              <h3>{s}</h3>
              <p>
                {
                  [
                    "위험과 보호의 이유를 먼저",
                    "설정과 측정 원리를 연결",
                    "가설을 세우고 직접 관찰",
                    "차이를 비교하고 원인 탐구",
                    "증거를 나의 언어로 정리",
                  ][i]
                }
              </p>
            </li>
          ))}
        </ol>
      </section>
      <section className="safety-banner">
        <ShieldCheck />
        <div>
          <span className="eyebrow">SAFETY FIRST</span>
          <h2>첫 실험은, 안전을 이해하는 것.</h2>
          <p>
            110 V와 220 V를 각각 배우고, 접지와 보호의 의미를 생각해 보세요.
          </p>
          <p className="caption">
            교육용 분류는 실제 장비 명판을 대신하지 않습니다. 이 학습은 장비
            안전을 인증하지 않습니다.
          </p>
        </div>
        <Link className="text-link" href="/safety">
          안전 학습 열기 →
        </Link>
      </section>
      <section>
        <div className="section-head">
          <div>
            <span className="eyebrow">INSTRUMENT ACADEMY</span>
            <h2>버튼보다 먼저, 원리를.</h2>
          </div>
          <Link className="text-link" href="/instruments">
            전체 보기 →
          </Link>
        </div>
        <div className="grid four">
          {instruments.map((x, i) => {
            const Icon = icons[i];
            return (
              <Link
                className="card instrument-card"
                key={x.id}
                href={`/instruments/${x.id}`}
              >
                <Icon />
                <h3>{x.name}</h3>
                <p>{x.quantity}</p>
                <span className="text-link">개념 살펴보기 ↗</span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
