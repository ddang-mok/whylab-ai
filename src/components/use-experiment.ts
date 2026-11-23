"use client";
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
      setError("실험 기록을 읽지 못했습니다. 임시 상태입니다.");
    }
    setReady(true);
  }, [id]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(experimentStorageKey(id), JSON.stringify(state));
      } catch {
        setError(
          "기록 저장이 차단되었습니다. 새로고침하면 기록이 사라질 수 있습니다.",
        );
      }
  }, [id, ready, state]);
  return { state, setState, ready, error };
}
