"use client";

import { canonical } from "@/lib/i18n/canonical";
import { useEffect, useState } from "react";
import {
  TRAINING_KEY,
  decodeTrainingState,
  emptyTrainingState,
} from "@/lib/instrument-safety/storage";
export function useSafetyTraining() {
  const [state, setState] = useState(emptyTrainingState);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setState(decodeTrainingState(localStorage.getItem(TRAINING_KEY)));
    } catch {
      setError(canonical("m0793"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(TRAINING_KEY, JSON.stringify(state));
      } catch {
        setError(canonical("m0794"));
      }
  }, [ready, state]);
  return {
    state,
    setState,
    ready,
    error,
  };
}
