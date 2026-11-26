"use client";

import { canonical } from "@/lib/i18n/canonical";
import { useEffect, useState } from "react";
import {
  decodeExperiment,
  emptyExperiment,
  experimentStorageKey,
} from "@/lib/experiments/storage";
import type { ExperimentId } from "@/lib/experiments/types";
export function useExperiment(id: ExperimentId) {
  const [state, setState] = useState(emptyExperiment);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setReady(false);
    try {
      setState(
        decodeExperiment(id, localStorage.getItem(experimentStorageKey(id))),
      );
    } catch {
      setError(canonical("m0789"));
    }
    setReady(true);
  }, [id]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(experimentStorageKey(id), JSON.stringify(state));
      } catch {
        setError(canonical("m0790"));
      }
  }, [id, ready, state]);
  return {
    state,
    setState,
    ready,
    error,
  };
}
