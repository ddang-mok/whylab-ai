import Link from "next/link";
import { VirtualLab } from "@/components/virtual-lab";
export default function Page() {
  return (
    <>
      <div className="page-label">03 / VIRTUAL LAB</div>
      <h1>가설을 세우고, 차이를 관찰하세요.</h1>
      <p className="lead">직류 저항 회로 · 예측 → 설정 → 관찰 → 기록</p>
      <p>
        <Link className="text-link" href="/safety/prelab">
          실험 전 학습 체크리스트 열기 →
        </Link>
      </p>
      <p>
        <Link className="button" href="/lab/instruments">
          교육용 가상 계측기 4종 열기 →
        </Link>
      </p>
      <p>
        <Link className="button" href="/lab/experiments">
          통합 실험 2종 시작하기 →
        </Link>
      </p>
      <p>
        <Link className="text-link" href="/lab/troubleshooting">
          측정 오류 조사 8개 사례 열기 →
        </Link>
      </p>
      <p>
        <Link className="button" href="/lab/breadboard">
          Breadboard Tutor · RC 조립 학습 →
        </Link>
      </p>
      <p>
        <Link className="text-link" href="/prelab">
          Pre-Lab Preview · 회로 자료 사전 검토 →
        </Link>
      </p>
      <VirtualLab />
    </>
  );
}
