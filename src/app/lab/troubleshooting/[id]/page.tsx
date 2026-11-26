import { notFound } from "next/navigation";
import { caseById, investigationCases } from "@/lib/investigations/registry";
import { InvestigationWorkspace } from "@/components/investigation-workspace";
export function generateStaticParams() {
  return investigationCases.map((s) => ({ id: s.id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const scenario = caseById(id);
  if (!scenario) notFound();
  return <InvestigationWorkspace key={scenario.id} scenario={scenario} />;
}
