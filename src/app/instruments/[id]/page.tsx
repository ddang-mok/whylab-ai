import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import { InstrumentKnowledgePanel } from "@/components/instrument-knowledge";
import { SafetyPrerequisite } from "@/components/safety-prerequisite";
import { notFound } from "next/navigation";
import Link from "next/link";
import { instruments } from "@/lib/registry";
import { Waveform } from "@/components/waveform";
export function generateStaticParams() {
  return instruments.map((x) => ({
    id: x.id,
  }));
}
export default async function Page({
  params,
}: {
  params: Promise<{
    id: string;
  }>;
}) {
  const { id } = await params;
  const instrument = instruments.find((x) => x.id === id);
  if (!instrument) notFound();
  return (
    <>
      <Link className="text-link" href="/instruments">
        <LocaleText>{canonical("m0003")}</LocaleText>
      </Link>
      <div className="page-label">
        <LocaleText>{canonical("qa0002")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{instrument.name}</LocaleText>
      </h1>
      <SafetyPrerequisite />
      <p>
        <Link className="text-link" href="/lab/instruments">
          <LocaleText>{canonical("m0004")}</LocaleText>
        </Link>
      </p>
      <div className="grid two">
        <article className="card">
          <span className="eyebrow">
            <LocaleText>{canonical("qa0003")}</LocaleText>
          </span>
          <h2>
            <LocaleText>{instrument.quantity}</LocaleText>
          </h2>
          <p className="lesson-text">
            <LocaleText>{instrument.principle}</LocaleText>
          </p>
          <div className="notice">
            <LocaleText>{canonical("m0005")}</LocaleText>
          </div>
          <Link href="/lab" className="button">
            <LocaleText>{canonical("m0006")}</LocaleText>
          </Link>
        </article>
        <LocaleText>
          {id === "oscilloscope" || id === "function-generator" ? (
            <Waveform />
          ) : (
            <article className="card">
              <h2>
                <LocaleText>{canonical("m0007")}</LocaleText>
              </h2>
              <p>
                <LocaleText>{canonical("m0008")}</LocaleText>
              </p>
              <Link href="/reflection" className="text-link">
                <LocaleText>{canonical("m0009")}</LocaleText>
              </Link>
            </article>
          )}
        </LocaleText>
      </div>
      <p className="caption">
        <LocaleText>{canonical("m0010")}</LocaleText>
      </p>
      <InstrumentKnowledgePanel instrumentId={id} />
      <Link href="/references" className="text-link">
        <LocaleText>{canonical("m0011")}</LocaleText>
      </Link>
    </>
  );
}
