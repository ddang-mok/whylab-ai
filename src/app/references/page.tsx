import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import { KnowledgeExplorer } from "@/components/knowledge-explorer";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0014")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0054")}</LocaleText>
      </h1>
      <article className="card prose">
        <h2>
          <LocaleText>{canonical("m0055")}</LocaleText>
        </h2>
        <p>
          <LocaleText>{canonical("m0056")}</LocaleText>
        </p>
        <h2>
          <LocaleText>{canonical("m0057")}</LocaleText>
        </h2>
        <p>
          <LocaleText>{canonical("m0058")}</LocaleText>
        </p>
        <h2>
          <LocaleText>{canonical("m0059")}</LocaleText>
        </h2>
        <p>
          <LocaleText>{canonical("m0060")}</LocaleText>
        </p>
        <h2>
          <LocaleText>{canonical("m0061")}</LocaleText>
        </h2>
        <p>
          <LocaleText>{canonical("m0062")}</LocaleText>
        </p>
      </article>
      <KnowledgeExplorer />
    </>
  );
}
