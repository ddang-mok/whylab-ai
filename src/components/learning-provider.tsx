"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  emptyState,
  loadState,
  saveState,
  type LearningState,
} from "@/lib/storage";
const Context = createContext<{
  state: LearningState;
  ready: boolean;
  update: (fn: (s: LearningState) => LearningState) => void;
}>({ state: emptyState(), ready: false, update: () => {} });
export function LearningProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(emptyState);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setState(loadState(localStorage));
    } catch {
      setError("저장소를 읽을 수 없어 임시 상태로 시작합니다.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        saveState(localStorage, state);
      } catch {
        setError(
          "로컬 저장이 차단되었거나 용량이 부족합니다. 새로고침하면 기록이 사라질 수 있습니다.",
        );
      }
    }
  }, [state, ready]);
  return (
    <Context.Provider value={{ state, ready, update: setState }}>
      {error && (
        <p role="alert" className="storage-error">
          {error}
        </p>
      )}
      {children}
    </Context.Provider>
  );
}
export const useLearning = () => useContext(Context);
