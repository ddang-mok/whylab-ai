"use client";

import { canonical } from "@/lib/i18n/canonical";
import { useEffect, useState } from "react";
import {
  decodeInvestigation,
  emptyInvestigation,
  investigationKey,
} from "@/lib/investigations/state";
import type { InvestigationCase } from "@/lib/investigations/registry";
export function useInvestigation(scenario: InvestigationCase) {
  const [state, setState] = useState(emptyInvestigation);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setState(
        decodeInvestigation(
          scenario,
          localStorage.getItem(investigationKey(scenario.id)),
        ),
      );
    } catch {
      setError(canonical("m0791"));
    }
    setReady(true);
  }, [scenario]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          investigationKey(scenario.id),
          JSON.stringify(state),
        );
      } catch {
        setError(canonical("m0792"));
      }
  }, [ready, state, scenario.id]);
  return {
    state,
    setState,
    ready,
    error,
  };
}
