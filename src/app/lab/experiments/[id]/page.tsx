import { notFound } from "next/navigation";
import { experiments } from "@/lib/experiments/types";
import { ExperimentWorkspace } from "@/components/experiment-workspace";
export function generateStaticParams() {
  return experiments.map((e) => ({ id: e.id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const experiment = experiments.find((e) => e.id === id);
  if (!experiment) notFound();
  return <ExperimentWorkspace key={experiment.id} id={experiment.id} />;
}
