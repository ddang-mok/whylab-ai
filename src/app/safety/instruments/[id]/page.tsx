import { notFound } from "next/navigation";
import { safetyModules } from "@/lib/instrument-safety/modules";
import { InstrumentSafetyTraining } from "@/components/instrument-safety-training";
export function generateStaticParams() {
  return safetyModules.map((m) => ({ id: m.id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!safetyModules.some((m) => m.id === id)) notFound();
  return <InstrumentSafetyTraining instrumentId={id} />;
}
