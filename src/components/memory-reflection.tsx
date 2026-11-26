"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslations, useFormatter } from 'next-intl';
import { useLabMemory } from './use-lab-memory';
import {unitLabel,baseUnitLabel} from '@/lib/memory/model';
import { comparison, analyze } from '@/lib/memory/analysis';
import { MEMORY_REFLECTION_PREFIX, memoryReflectionSchema, restoreMemoryReflection } from '@/lib/memory/reflection';
export function MemoryReflection() {
  const t = useTranslations(),
    f = useFormatter(),
    {
      state,
      ready
    } = useLabMemory();
  const [selected, setSelected] = useState(''),
    [session, setSession] = useState<ReturnType<typeof restoreMemoryReflection> | null>(null),
    [error, setError] = useState(false),
    [complete, setComplete] = useState(false);
  useEffect(() => {
    setSelected(new URLSearchParams(window.location.search).get('record') ?? '');
  }, []);
  const record = state.records.find(r => r.id === selected);
  useEffect(() => {
    let active = true;
    setSession(null);
    if (!record) return;
    void crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(record))).then(buf => {
      if (!active) return;
      const fingerprint = Array.from(new Uint8Array(buf), n => n.toString(16).padStart(2, '0')).join('');
      try {
        setSession(restoreMemoryReflection(localStorage.getItem(MEMORY_REFLECTION_PREFIX + record.id), record.id, fingerprint));
      } catch {
        setError(true);
      }
    }).catch(() => setError(true));
    return () => {
      active = false;
    };
  }, [record]);
  if (!ready) return <p role="status">{t('m0285')}</p>;
  if (!record) return <><h1>{t('mem_offline_reflection')}</h1><p>{t('mem_empty')}</p><Link href="/memory">{t('mem_title')}</Link></>;
  let analysis: ReturnType<typeof analyze> | null = null;
  try {
    analysis = analyze(state.records, record);
  } catch {/* Missing valid context never creates an estimate. */}
  const d = comparison(record);
  const save = (advance: boolean) => {
    try {
      if (!session) throw Error();
      const next = memoryReflectionSchema.parse({
        ...session,
        step: advance ? Math.min(5, session.step + 1) : session.step
      });
      localStorage.setItem(MEMORY_REFLECTION_PREFIX + record.id, JSON.stringify(next));
      setSession(next);
      setError(false);
      if (advance && session.step === 5) setComplete(true);
    } catch {
      setError(true);
    }
  };
  return <><h1>{t('mem_offline_reflection')}</h1><p className="notice">{t('mem_reflect_privacy')}</p><Link className="text-link" href="/memory">{t('mem_title')}</Link>
 <section className="card"><h2>{t('mem_raw')}</h2><p>{f.number(record.raw, {
          maximumSignificantDigits: 10
        })} {unitLabel(record.unit)} · {t(`mem_${record.origin}`)}</p><p>{record.instrument.physicalId} · {record.configuration.function}</p><p>{analysis ? t(`mem_status_${analysis.state}`) : t('mem_status_insufficient')}</p>{d && <p>{t('mem_compare')}: {f.number(d.difference, {
          maximumSignificantDigits: 10
        })} {baseUnitLabel(record.unit)}</p>}<p>{t('mem_limitations')}</p></section>
 {error && <p role="alert">{t('mem_error')}</p>}
 {session && <section className="card"><h2>{t(`mem_question${session.step + 1}`)}</h2><label>{t('mem_answer')}<textarea aria-label={t('mem_answer')} maxLength={2000} value={session.answers[session.step]} onChange={e => {
          setComplete(false);
          setSession({
            ...session,
            answers: session.answers.map((s, i) => i === session.step ? e.target.value : s)
          });
        }} /></label><div className="actions"><button className="button" disabled={!session.answers[session.step].trim()} onClick={() => save(true)}>{t('mem_reflect_save')}</button>{session.step > 0 && <button className="text-button" onClick={() => setSession({
          ...session,
          step: session.step - 1
        })}>{t('mem_back')}</button>}</div></section>}
 {complete && <p role="status">{t('mem_reflection_done')}</p>}
 </>;
}
