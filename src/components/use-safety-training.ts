"use client";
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
      setError("학습 기록을 읽을 수 없습니다. 임시 상태로 시작합니다.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(TRAINING_KEY, JSON.stringify(state));
      } catch {
        setError(
          "학습 기록을 저장할 수 없습니다. 새로고침하면 기록이 사라질 수 있습니다.",
        );
      }
  }, [ready, state]);
  return { state, setState, ready, error };
}
