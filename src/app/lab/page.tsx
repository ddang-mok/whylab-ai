import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { VirtualLab } from "@/components/virtual-lab";
export default function Page() {
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0009")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0021")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0022")}</LocaleText>
      </p>
      <p>
        <Link className="text-link" href="/safety/prelab">
          <LocaleText>{canonical("m0023")}</LocaleText>
        </Link>
      </p>
      <p>
        <Link className="button" href="/lab/instruments">
          <LocaleText>{canonical("m0024")}</LocaleText>
        </Link>
      </p>
      <p>
        <Link className="button" href="/lab/experiments">
          <LocaleText>{canonical("m0025")}</LocaleText>
        </Link>
      </p>
      <p>
        <Link className="text-link" href="/lab/troubleshooting">
          <LocaleText>{canonical("m0026")}</LocaleText>
        </Link>
      </p>
      <p>
        <Link className="button" href="/lab/breadboard">
          <LocaleText>{canonical("m0027")}</LocaleText>
        </Link>
      </p>
      <p>
        <Link className="text-link" href="/prelab">
          <LocaleText>{canonical("m0028")}</LocaleText>
        </Link>
      </p>
      <VirtualLab />
    </>
  );
}
