import { SafetyAcademy } from "@/components/safety-academy";
export default function Page() {
  return (
    <>
      <div className="page-label">01 / SAFETY ACADEMY</div>
      <h1>안전은 절차보다 먼저, 이해에서.</h1>
      <p className="lead">
        110 V와 220 V 개념을 각각 살펴보고 접지, 보호, 실험 전 원칙을
        연결하세요.
      </p>
      <SafetyAcademy />
    </>
  );
}
