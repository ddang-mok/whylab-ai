import { Reflection } from "@/components/reflection";
export default function Page() {
  return (
    <>
      <div className="page-label">05 / AI REFLECTION</div>
      <h1>관찰을 나의 설명으로 바꾸는 시간.</h1>
      <p className="lead">
        AI 대화는 준비 중 · 지금은 자기 성찰 노트를 작성할 수 있습니다.
      </p>
      <Reflection />
    </>
  );
}
