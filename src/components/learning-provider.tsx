"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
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
}>({
  state: emptyState(),
  ready: false,
  update: () => {},
});
export function LearningProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(emptyState);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setState(loadState(localStorage));
    } catch {
      setError(canonical("m0563"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        saveState(localStorage, state);
      } catch {
        setError(canonical("m0564"));
      }
    }
  }, [state, ready]);
  return (
    <Context.Provider
      value={{
        state,
        ready,
        update: setState,
      }}
    >
      <LocaleText>
        {error && (
          <p role="alert" className="storage-error">
            <LocaleText>{error}</LocaleText>
          </p>
        )}
      </LocaleText>
      <LocaleText>{children}</LocaleText>
    </Context.Provider>
  );
}
export const useLearning = () => useContext(Context);
