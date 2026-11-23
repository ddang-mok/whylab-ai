import { ArrowDown, ArrowRight, FlaskConical, ShieldCheck, Activity, Zap, Gauge, Waves } from "lucide-react";
import { ko } from "@/lib/i18n/ko";
const icons = [Zap, Activity, Gauge, Waves];
export default function Home() {
  return <main>
    <header><a className="brand" href="#"><FlaskConical size={26} />{ko.brand}<span className="badge">FOUNDATION</span></a><a className="nav-link" href="#learning">학습 로드맵 <ArrowDown size={16}/></a></header>
    <section className="hero"><div className="eyebrow"><span className="dot"/> 생각하는 엔지니어를 위한 실험실</div><h1>측정에서 끝나지 않는 실험.<br/><em>‘왜’에서 시작하는 이해.</em></h1><p>{ko.tagline}</p><p className="intro">안전의 이유부터 파형의 의미까지.<br/>예측하고, 관찰하고, 스스로 설명하는 실험을 준비합니다.</p><a className="button" href="#learning">학습 여정 살펴보기 <ArrowRight size={18}/></a><div className="hero-note">전기·전자공학을 위한 첫 번째 학습 여정 · 개발 초기 단계</div></section>
    <section id="learning" className="learning"><div className="section-top"><div><div className="eyebrow">LEARNING JOURNEY</div><h2>이해가 쌓이는 다섯 단계</h2></div><span className="muted">기능 구현 예정</span></div><ol className="steps">{ko.steps.map((step, i) => <li key={step}><span className="step-number">0{i+1}</span><h3>{step}</h3><p>{["위험을 이해하고 안전 원칙을 익혀요.","측정 원리와 설정의 의미를 배워요.","예측을 세우고 가상으로 관찰해요.","차이를 비교하고 원인을 탐구해요.","근거를 바탕으로 나의 언어로 설명해요."][i]}</p></li>)}</ol></section>
    <section className="safety"><ShieldCheck size={30}/><div><div className="eyebrow">SAFETY FIRST</div><h2>첫 번째 실험은, 안전을 이해하는 것.</h2><p>110 V와 220 V 개념을 각각 배운 뒤 L·N·PE, 섀시·신호 접지, 입력 정격과 측정 보호를 학습합니다.</p><div className="pills"><span>110 V 개념 · 예정</span><span>220 V 개념 · 예정</span></div><p className="fine">전압 분류는 교육용이며 실제 장비의 명판 정격을 대신하지 않습니다. 실제 장비의 안전을 인증하지 않으며, 활선 전원 배선이나 보호 접지 우회 방법을 제공하지 않습니다.</p></div></section>
    <section className="instruments"><div className="eyebrow">MEET YOUR INSTRUMENTS</div><h2>버튼보다 먼저, 원리를.</h2><div className="instrument-grid">{ko.instruments.map((name,i)=>{const Icon=icons[i];return <article key={name}><Icon size={28}/><h3>{name}</h3><p>{["전압과 전류 제한의 의미", "시간에 따른 신호의 관찰", "측정 모드와 입력의 이해", "파형과 주파수의 관계"][i]}</p><span className="muted">학습 모듈 예정</span></article>})}</div></section>
    <footer><span>{ko.brand} · Don't Just Measure. Understand Why.</span><span>교육용 가상 환경 · 실제 계측기 연결 없음</span></footer>
  </main>;
}
