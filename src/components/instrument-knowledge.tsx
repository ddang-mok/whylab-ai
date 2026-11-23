import Link from "next/link";
import type { AnyTechnicalFact } from "@/lib/knowledge/types";
import { sourceRegistry } from "@/lib/knowledge/sources";
import { knowledgeForInstrument } from "@/lib/knowledge/registry";
import {
  hasVerifiedEvidence,
  formatSpecification,
} from "@/lib/knowledge/verification";
export function FactCard({ fact }: { fact: AnyTechnicalFact }) {
  const source = sourceRegistry.find((x) => x.id === fact.sourceId);
  const verified = hasVerifiedEvidence(fact);
  return (
    <article className="card knowledge-fact">
      <div className="section-head">
        <h3>{fact.labelKo}</h3>
        <span className={`verification-badge ${verified ? "verified" : ""}`}>
          {verified ? "공식 자료 검증 완료" : "미검증 · 실제 사양 주장 아님"}
        </span>
      </div>
      <p>{fact.educationKo}</p>
      <p className="spec-value">
        <b>모델별 사양: </b>
        {verified && fact.value
          ? formatSpecification(fact.value)
          : "지원 여부·수치 범위 미확인"}
      </p>
      <details>
        <summary>출처와 적용 한계</summary>
        <dl className="evidence-list">
          <dt>내부 참고 모델</dt>
          <dd>{fact.referenceModel}</dd>
          <dt>검증일</dt>
          <dd>{fact.verificationDate ?? "없음 · 미검증"}</dd>
          <dt>적용 조건</dt>
          <dd>{fact.conditions}</dd>
          <dt>시뮬레이션 한계</dt>
          <dd>{fact.simulationLimitations}</dd>
          <dt>공식 자료</dt>
          <dd>
            {source ? (
              <>
                <a
                  className="text-link"
                  href={source.officialURL}
                  target="_blank"
                  rel="noreferrer"
                >
                  {source.kind === "discovery"
                    ? "공식 제품 자료 탐색 경로 후보 ↗"
                    : "공식 원문 ↗"}
                </a>
                <p>{source.note}</p>
              </>
            ) : (
              "출처 미등록"
            )}
          </dd>
          <dt>문서명</dt>
          <dd>{source?.documentTitle ?? "미확인"}</dd>
          <dt>개정 / 페이지·절</dt>
          <dd>
            {source?.revision ?? "미확인"} /{" "}
            {fact.sourceSection ?? source?.section ?? "미확인"}
          </dd>
          <dt>접근 시도일</dt>
          <dd>{source?.accessedOn ?? "없음"}</dd>
          <dt>검증 보류 사유</dt>
          <dd>
            {fact.reason ?? (verified ? "해당 없음" : "검증 메타데이터 불충분")}
          </dd>
        </dl>
      </details>
    </article>
  );
}
export function InstrumentKnowledgePanel({
  instrumentId,
}: {
  instrumentId: string;
}) {
  const profile = knowledgeForInstrument(instrumentId);
  if (!profile) return null;
  return (
    <section id="instrument-evidence" className="knowledge-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">KNOWLEDGE & EVIDENCE</span>
          <h2>설정의 의미와 검증 상태</h2>
        </div>
        <Link className="text-link" href="/references">
          전체 출처·용어집 →
        </Link>
      </div>
      <p className="caption">
        아래는 일반 교육 개념입니다. 미검증 항목을 실제 장비의 기능·사양·안전
        한계로 사용하지 마세요.
      </p>
      <div className="grid two">
        {profile.facts.map((f) => (
          <FactCard key={f.id} fact={f} />
        ))}
      </div>
    </section>
  );
}
