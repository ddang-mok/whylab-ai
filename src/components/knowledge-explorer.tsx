"use client";
import { useState } from "react";
import { allFacts, knowledgeRegistry } from "@/lib/knowledge/registry";
import { glossary } from "@/lib/knowledge/glossary";
import { hasVerifiedEvidence } from "@/lib/knowledge/verification";
import { FactCard } from "./instrument-knowledge";
export function KnowledgeExplorer() {
  const [model, setModel] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const verified = allFacts.filter((f) => hasVerifiedEvidence(f)).length;
  const facts = allFacts.filter(
    (f) =>
      (model === "all" || f.referenceModel === model) &&
      (status === "all" || (status === "verified") === hasVerifiedEvidence(f)),
  );
  const terms = glossary.filter((t) =>
    `${t.english} ${t.korean} ${t.explanationKo}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <section id="knowledge">
        <div className="section-head">
          <h2>계측기 지식 레지스트리</h2>
          <span className="muted">
            공식 검증 {verified} / {allFacts.length}
          </span>
        </div>
        <div className="notice">
          공식 원문 접근이 네트워크 정책의 CONNECT 403으로 차단되어 현재 모델별
          사양은 미검증입니다. 문서명·개정·절·검증일은 확인 전까지 비워 두며,
          수치 범위를 실제 사양으로 노출하지 않습니다. 제품 자료 탐색 링크는
          경로 후보이며 유효성이 확인된 문서 인용이 아닙니다.
        </div>
        <div className="knowledge-filters">
          <label>
            계측기
            <select
              aria-label="계측기"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              <option value="all">모든 계측기</option>
              {Object.values(knowledgeRegistry).map((p) => (
                <option key={p.referenceModel} value={p.referenceModel}>
                  {p.publicCategory}
                </option>
              ))}
            </select>
          </label>
          <label>
            검증 상태
            <select
              aria-label="검증 상태"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">전체</option>
              <option value="verified">공식 검증 완료</option>
              <option value="unverified">미검증</option>
            </select>
          </label>
        </div>
        <p aria-live="polite" className="caption">
          표시 항목 {facts.length}개
        </p>
        <div className="grid two">
          {facts.map((f) => (
            <FactCard key={f.id} fact={f} />
          ))}
        </div>
        {facts.length === 0 && (
          <div className="empty">
            해당 조건의 항목이 없습니다. 검증 완료 사양은 공식 원문 확인 후에만
            등록합니다.
          </div>
        )}
      </section>
      <section id="glossary">
        <h2>한국어 교육 용어집</h2>
        <p className="caption">
          일반 원리 설명이며 특정 장비의 지원 기능을 증명하지 않습니다.
        </p>
        <label>
          용어 검색
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 분해능, RMS, 부하 기준"
          />
        </label>
        <div className="grid two">
          {terms.map((t) => (
            <article className="card" key={t.id}>
              <span className="eyebrow">{t.english}</span>
              <h3>{t.korean}</h3>
              <p>{t.explanationKo}</p>
              <p className="caption">주의: {t.limitationKo}</p>
            </article>
          ))}
        </div>
        {terms.length === 0 && <p role="status">일치하는 용어가 없습니다.</p>}
      </section>
    </>
  );
}
