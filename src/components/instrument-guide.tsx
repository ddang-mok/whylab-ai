import { GuidanceExplanation } from "./learning-guidance";
import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
export const controlHelp: Record<string, string> = {
  "설정 전압 (V)": canonical("m0351"),
  "전류 제한 (A)": canonical("m0352"),
  "가상 부하 (Ω)": canonical("m0353"),
  "발생 주파수 (Hz)": canonical("m0354"),
  "설정 Vpp (V)": canonical("m0355"),
  "DC 오프셋 (V)": canonical("m0356"),
  "발생기 가상 부하 (Ω)": canonical("m0357"),
  "수직 위치 (div)": canonical("m0358"),
  "수평 위치 (ms)": canonical("m0359"),
  "트리거 레벨 (V)": canonical("m0360"),
  "Volts/div": canonical("m0361"),
  "Time/div": canonical("m0362"),
  "출력 부하 기준": canonical("m0363"),
  커플링: canonical("m0364"),
  "트리거 소스": canonical("m0365"),
  "트리거 기울기": canonical("m0366"),
  "가상 프로브 실제 비율": canonical("m0367"),
  "프로브 표시 보정": canonical("m0368"),
  "측정 기능": canonical("m0369"),
  "가상 단자": canonical("m0370"),
  "측정 범위": canonical("m0371"),
};
const guides: Record<
  string,
  {
    purpose: string;
    question: string;
    reason: string;
  }
> = {
  "dc-power-supply": {
    purpose: canonical("m0372"),
    question: canonical("m0373"),
    reason: canonical("m0374"),
  },
  "function-generator": {
    purpose: canonical("m0375"),
    question: canonical("m0376"),
    reason: canonical("m0377"),
  },
  oscilloscope: {
    purpose: canonical("m0378"),
    question: canonical("m0379"),
    reason: canonical("m0380"),
  },
  "digital-multimeter": {
    purpose: canonical("m0381"),
    question: canonical("m0382"),
    reason: canonical("m0383"),
  },
};
export function InstrumentGuide({
  id,
  settings,
}: {
  id: string;
  settings: string;
}) {
  const guide = guides[id];
  return (
    <div className="instrument-guide">
      <GuidanceExplanation title={guide.question}><p className="instrument-purpose">
        <LocaleText>{guide.purpose}</LocaleText>
      </p></GuidanceExplanation>
      <div className="setting-summary">
        <span className="pill">
          <LocaleText>{canonical("m0384")}</LocaleText>
        </span>
        <strong>
          <LocaleText>{settings}</LocaleText>
        </strong>
      </div>
      <details className="why-hint">
        <summary>
          <LocaleText>{canonical("m0385")}</LocaleText>
          <LocaleText>{guide.question}</LocaleText>
        </summary>
        <p>
          <LocaleText>{guide.reason}</LocaleText>
        </p>
      </details>
    </div>
  );
}
export function EngineeringTerms() {
  return (
    <details className="term-guide">
      <summary>
        <LocaleText>{canonical("m0386")}</LocaleText>
      </summary>
      <dl>
        <div>
          <dt>
            <LocaleText>{canonical("m0387")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{canonical("m0388")}</LocaleText>
          </dd>
        </div>
        <div>
          <dt>
            <LocaleText>{canonical("m0389")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{canonical("m0390")}</LocaleText>
          </dd>
        </div>
        <div>
          <dt>CV / CC</dt>
          <dd>
            <LocaleText>{canonical("m0391")}</LocaleText>
          </dd>
        </div>
        <div>
          <dt>
            <LocaleText>{canonical("m0392")}</LocaleText>
          </dt>
          <dd>
            <LocaleText>{canonical("m0393")}</LocaleText>
          </dd>
        </div>
      </dl>
    </details>
  );
}
