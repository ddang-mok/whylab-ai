import { SafetyPrerequisite } from "@/components/safety-prerequisite";
import Link from "next/link";
import { instruments } from "@/lib/registry";
export default function Page() {
  return (
    <>
      <div className="page-label">02 / INSTRUMENT ACADEMY</div>
      <h1>설정 하나에도 이유가 있습니다.</h1>
      <p className="lead">
        계측기의 역할과 관찰할 물리량을 연결하세요. 현재는 일반 원리 소개이며
        실제 장비 조작 수업은 준비 중입니다.
      </p>
      <SafetyPrerequisite />
      <div className="grid two">
        {instruments.map((x, i) => (
          <Link
            className="card equipment"
            key={x.id}
            href={`/instruments/${x.id}`}
          >
            <div className="equipment-display">
              <span>0{i + 1} / CONCEPT</span>
              <strong>{["V · A", "V / t", "V · A · Ω", "A · f"][i]}</strong>
              <span>GENERIC INSTRUMENT</span>
            </div>
            <h2>{x.name}</h2>
            <p>{x.principle}</p>
            <span className="text-link">원리 살펴보기 →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
