"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { useLearning } from "./learning-provider";
import { safetyCompletion, safetyLessons } from "@/lib/safety";
export function SafetyPrerequisite() {
  const { state, ready } = useLearning();
  const count = safetyCompletion(state.completedLessons);
  return (
    <div className="notice">
      <strong>
        <LocaleText>{canonical("m0703")}</LocaleText>
      </strong>
      <p>
        <LocaleText>
          {ready
            ? canonical("m0704", {
                p0: count,
                p1: safetyLessons.length,
              })
            : canonical("m0705")}
        </LocaleText>
        .<LocaleText> </LocaleText>
        <LocaleText>
          {count === safetyLessons.length
            ? canonical("m0706")
            : canonical("m0707")}
        </LocaleText>
      </p>
      <Link className="text-link" href="/safety">
        <LocaleText>{canonical("m0708")}</LocaleText>
      </Link>
      <p>
        <Link className="text-link" href="/safety/instruments">
          <LocaleText>{canonical("m0709")}</LocaleText>
        </Link>
        <LocaleText> </LocaleText>·<LocaleText> </LocaleText>
        <Link className="text-link" href="/safety/prelab">
          <LocaleText>{canonical("m0069")}</LocaleText>
        </Link>
      </p>
      <p className="caption">
        <LocaleText>{canonical("m0710")}</LocaleText>
      </p>
    </div>
  );
}
