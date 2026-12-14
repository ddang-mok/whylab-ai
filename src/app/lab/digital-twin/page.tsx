import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
export default function Page() {
  return <>
    <h1><LocaleText>{canonical("twin_title")}</LocaleText></h1>
    <p className="lead"><LocaleText>{canonical("twin_intro")}</LocaleText></p>
    <p><a className="text-link" href="/digital-twin/index.html#seats"><LocaleText>{canonical("twin_full")}</LocaleText></a></p>
    <LocaleAttributes><iframe title={canonical("twin_frame")} src="/digital-twin/index.html#seats" style={{width:"100%",height:"85vh",minHeight:720,border:0}} /></LocaleAttributes>
  </>;
}
