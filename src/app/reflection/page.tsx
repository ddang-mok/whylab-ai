import Link from "next/link";
import { Reflection } from "@/components/reflection";
export default function Page() {
  return (
    <>
      <div className="page-label">05 / AI REFLECTION</div>
      <h1>관찰을 나의 설명으로 바꾸는 시간.</h1>
      <p className="lead">
        실험 기록에 연결된 소크라테스식 튜터 또는 자기 성찰 노트를 선택하세요.
      </p>
      <p>
        <Link className="button" href="/reflection/tutor">
          실험 기록으로 튜터 시작하기 →
        </Link>
      </p>
      <Reflection />
    </>
  );
}
