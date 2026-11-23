import { VirtualLab } from "@/components/virtual-lab";
export default function Page() {
  return (
    <>
      <div className="page-label">03 / VIRTUAL LAB</div>
      <h1>가설을 세우고, 차이를 관찰하세요.</h1>
      <p className="lead">직류 저항 회로 · 예측 → 설정 → 관찰 → 기록</p>
      <VirtualLab />
    </>
  );
}
