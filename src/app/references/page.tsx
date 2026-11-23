import { KnowledgeExplorer } from "@/components/knowledge-explorer";
export default function Page() {
  return (
    <>
      <div className="page-label">TRANSPARENCY / REFERENCES</div>
      <h1>모델의 범위와 참고 자료</h1>
      <article className="card prose">
        <h2>일반 원리와 단순화</h2>
        <p>
          직류 회로는 I = V/R, P = VI를 사용하는 이상적 저항 모델입니다. 파형은
          V(t) = A sin(2πft)인 이상적 수학 신호입니다. 온도, 잡음, 계측기 부하와
          장비 보호 동작은 재현하지 않습니다.
        </p>
        <h2>기술 자료 검증 상태</h2>
        <p>
          모델별 공식 문서 검증은 아직 완료되지 않았습니다. 따라서 특정 제조사
          장비의 사양, 지원 버튼, 정격을 주장하지 않습니다. 내부 검증 대상은
          Keysight E36312A, DSOX1204G, 34461A, 33512B입니다. 검증 후
          문서명·개정일·페이지와 공식 URL을 출처 목록에 기록할 예정입니다.
          제조사의 보증이나 후원을 의미하지 않습니다.
        </p>
        <h2>안전 교육의 범위</h2>
        <p>
          110 V와 220 V는 교육용 분류입니다. 정확한 허용 입력은 실제 명판과 공식
          설명서가 기준입니다. 본 학습은 안전 인증, 실제 작업 허가, 활선 배선
          지침을 제공하지 않습니다. 보호 접지는 우회하지 않습니다.
        </p>
        <h2>학습 데이터</h2>
        <p>
          개념 확인, 실험 수행 여부, 예측, 저장한 자기 성찰은 버전 1 로컬
          저장소에 보관합니다. 브라우저 데이터 삭제 시 소실되며 계정 간 동기화는
          없습니다. AI 대화는 기본 비활성화되어 있습니다.
        </p>
      </article>
      <KnowledgeExplorer />
    </>
  );
}
