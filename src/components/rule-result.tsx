import { outcomeLabels } from "@/lib/instrument-safety/rules";
import type { RuleResult as Result } from "@/lib/instrument-safety/types";
export function RuleResult({ result }: { result: Result }) {
  return (
    <section className="notice" aria-label="모델 경고 결과" aria-live="polite">
      <strong>{outcomeLabels[result.outcome]}</strong>
      <ul>
        {result.messages.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <p className="caption">
        체크 완료나 경고 미검출을 운전 가능 판정으로 해석하지 마세요. 학생
        본인·주변 사람·계측기·측정 대상의 실제 상태는 검증하지 않습니다.
      </p>
    </section>
  );
}
