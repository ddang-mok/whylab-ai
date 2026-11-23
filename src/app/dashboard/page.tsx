import { Dashboard } from "@/components/dashboard";
export default function Page() {
  return (
    <>
      <div className="page-label">MY LEARNING</div>
      <h1>오늘은 어떤 ‘왜’를 탐구할까요?</h1>
      <p className="lead">작은 관찰이 깊은 이해로 이어지는 나만의 실험 노트.</p>
      <Dashboard />
    </>
  );
}
