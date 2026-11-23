"use client";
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
      setError("조사 기록을 읽지 못해 임시 상태로 시작합니다.");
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
        setError("로컬 저장 실패: 새로고침하면 기록이 사라질 수 있습니다.");
      }
  }, [ready, state, scenario.id]);
  return { state, setState, ready, error };
}
