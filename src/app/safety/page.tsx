import Link from "next/link";
import { SafetyAcademy } from "@/components/safety-academy";
export default function Page() {
  return (
    <>
      <div className="page-label">01 / SAFETY ACADEMY</div>
      <h1>전기전자 실험실 기초 안전교육</h1>
      <p className="lead">
        계측기 조작 학습 전, 6개 수업에서 전원·접지·장비 보호의 이유를
        이해하세요.
      </p>
      <div className="actions safety-path-links">
        <Link className="text-link" href="/safety/instruments">
          다음 단계: 계측기별 안전 시나리오 →
        </Link>
        <Link className="text-link" href="/safety/prelab">
          실험 전 학습 체크리스트 →
        </Link>
      </div>
      <SafetyAcademy />
    </>
  );
}
