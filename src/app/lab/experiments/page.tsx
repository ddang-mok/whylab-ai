import Link from "next/link";
import { experiments } from "@/lib/experiments/types";
export default function Page() {
  return (
    <>
      <div className="page-label">INTEGRATED VIRTUAL ELECTRONICS LAB</div>
      <h1>하나의 회로, 연결되는 관찰.</h1>
      <p className="lead">
        배우기 → 예측 → 설정 → 실험 → 분석 → 성찰. 동일한 회로 모델을 신호원과
        계측기가 함께 사용합니다.
      </p>
      <p>
        <Link className="text-link" href="/lab/troubleshooting">
          측정 차이의 원인 조사하기 →
        </Link>
      </p>
      <div className="grid two">
        {experiments.map((e) => (
          <Link className="card" href={`/lab/experiments/${e.id}`} key={e.id}>
            <span className="eyebrow">SIX-STEP EXPERIMENT</span>
            <h2>{e.title}</h2>
            <p>{e.equipment}</p>
            <p>{e.objective}</p>
            <span className="text-link">실험 시작 / 이어하기 →</span>
          </Link>
        ))}
      </div>
      <div className="notice">
        모든 연결은 가상입니다. 실제 장비 정격·입력 보호·과도 응답을 인증하거나
        재현하지 않습니다. 모델 가정에서 발생하는 차이만 계산하며 인위적인
        오차는 추가하지 않습니다.
      </div>
      <Link className="text-link" href="/lab/instruments">
        개별 가상 계측기 탐구 →
      </Link>
    </>
  );
}
