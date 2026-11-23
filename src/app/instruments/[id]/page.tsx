import { InstrumentKnowledgePanel } from "@/components/instrument-knowledge";
import { SafetyPrerequisite } from "@/components/safety-prerequisite";
import { notFound } from "next/navigation";
import Link from "next/link";
import { instruments } from "@/lib/registry";
import { Waveform } from "@/components/waveform";
export function generateStaticParams() {
  return instruments.map((x) => ({ id: x.id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const instrument = instruments.find((x) => x.id === id);
  if (!instrument) notFound();
  return (
    <>
      <Link className="text-link" href="/instruments">
        ← 계측기 목록
      </Link>
      <div className="page-label">INSTRUMENT PRINCIPLES</div>
      <h1>{instrument.name}</h1>
      <SafetyPrerequisite />
      <p>
        <Link className="text-link" href="/lab/instruments">
          교육용 가상 계측기 조작하기 →
        </Link>
      </p>
      <div className="grid two">
        <article className="card">
          <span className="eyebrow">WHAT & WHY</span>
          <h2>{instrument.quantity}</h2>
          <p className="lesson-text">{instrument.principle}</p>
          <div className="notice">
            일반 원리 소개입니다. 모델별 정격·버튼·입력 보호의 재현은 공식 자료
            검증 후 구현 예정입니다.
          </div>
          <Link href="/lab" className="button">
            이상적 DC 회로 탐구 →
          </Link>
        </article>
        {id === "oscilloscope" || id === "function-generator" ? (
          <Waveform />
        ) : (
          <article className="card">
            <h2>생각해 볼 질문</h2>
            <p>
              설정한 값과 관찰한 값이 다르다면, 어떤 조건과 가정을 먼저 확인해야
              할까요?
            </p>
            <Link href="/reflection" className="text-link">
              나의 가설 기록하기 →
            </Link>
          </article>
        )}
      </div>
      <p className="caption">
        파형 미리보기는 독립적인 수학적 시각화이며 특정 장비의 지원 제어를
        뜻하지 않습니다.
      </p>
      <InstrumentKnowledgePanel instrumentId={id} />
      <Link href="/references" className="text-link">
        모델 범위와 참고 자료 →
      </Link>
    </>
  );
}
