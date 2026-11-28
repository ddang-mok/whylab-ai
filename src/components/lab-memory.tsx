"use client";

import { useState, useMemo } from 'react';
import { useTranslations, useFormatter } from 'next-intl';
import Link from 'next/link';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { useLabMemory } from './use-lab-memory';
import { instruments } from '@/lib/registry';
import { unitLabel, MEMORY_KEY, categories, unitCodes, units, recordSchema, profileSchema, appendRecord, exportMemory, importMemory, removeRecord, normalized, unknownConfiguration, type MeasurementRecord, type Unit } from '@/lib/memory/model';
import { MEMORY_REFLECTION_PREFIX } from '@/lib/memory/reflection';
import { analyze, comparison, correctedValue } from '@/lib/memory/analysis';
const nullable = (value: string) => value.trim() || null;
const num = (value: string) => value.trim() === '' ? null : Number(value);
function download(data: string) {
  const url = URL.createObjectURL(new Blob([data], {
      type: 'application/json'
    })),
    a = document.createElement('a');
  a.href = url;
  a.download = 'whylab-memory.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function LabMemory() {
  const t = useTranslations(),
    f = useFormatter(),
    store = useLabMemory(),
    {
      state
    } = store;
  const [instrumentPanelOpen,setInstrumentPanelOpen]=useState(false);
  const [entry, setEntry] = useState(false),
    [step, setStep] = useState(1),
    [status, setStatus] = useState(''),
    [deleting, setDeleting] = useState<{
      kind: 'record' | 'instrument' | 'recovery' | 'wipe';
      id: string;
    } | null>(null);
  const [physicalId, setPhysical] = useState(''),
    [category, setCategory] = useState<typeof categories[number]>('digital-multimeter'),
    [model, setModel] = useState(''),
    [university, setUniversity] = useState(''),
    [laboratory, setLaboratory] = useState('');
  const [instrumentId, setInstrumentId] = useState(''),
    [origin, setOrigin] = useState(''),
    [fn, setFn] = useState<MeasurementRecord['configuration']['function']>('DCV'),
    [raw, setRaw] = useState(''),
    [unit, setUnit] = useState<Unit>('V');
  const [referenceType, setReferenceType] = useState<MeasurementRecord['reference']['type']>('none'),
    [refValue, setRefValue] = useState(''),
    [refUnit, setRefUnit] = useState<Unit>('V'),
    [refSource, setRefSource] = useState(''),
    [refMethod, setRefMethod] = useState(''),
    [refU, setRefU] = useState(''),
    [independent, setIndependent] = useState(false);
  const [extra, setExtra] = useState<Record<string, string>>({}),
    [selectedId, setSelected] = useState(''),
    [demo, setDemo] = useState(false),
    [showCorrected, setShowCorrected] = useState(false),
    [historyOpen, setHistoryOpen] = useState(false);
  const [filters, setFilters] = useState({
    instrument: '',
    experiment: '',
    function: '',
    range: ''
  });
  const text = (id: string, value: string, change: (s: string) => void, type = 'text') => <label>{t(id)}<input aria-label={t(id)} type={type} step={type === 'number' ? 'any' : undefined} maxLength={type === 'number' ? undefined : 2000} value={value} onChange={e => change(e.target.value)} /></label>;
  const field = (key: string, id: string, type = 'text') => text(id, extra[key] ?? '', v => setExtra({
    ...extra,
    [key]: v
  }), type);
  const choices = (id: string, value: string, change: (s: string) => void, options: readonly (readonly [string, string])[]) => <label>{t(id)}<select aria-label={t(id)} value={value} onChange={e => change(e.target.value)}>{options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select></label>;
  const unitSelect = (id: string, value: Unit, change: (u: Unit) => void) => choices(id, value, v => change(v as Unit), unitCodes.map(u => [u, unitLabel(u)]));
  const fail = () => setStatus('mem_error');
  const saveRecord = () => {
    try {
      const instrument = state.instruments.find(p => p.id === instrumentId);
      if (!instrument || !origin || num(raw) === null) throw Error();
      const c = unknownConfiguration();
      const timestamp = extra.time ? new Date(extra.time).toISOString() : new Date().toISOString();
      const r = recordSchema.parse({
        version: 1,
        id: crypto.randomUUID(),
        timestamp,
        timestampBasis: extra.time ? 'measurement' : 'entry',
        localProfile: nullable(extra.profile ?? ''),
        experiment: {
          id: nullable(extra.experimentId ?? ''),
          title: extra.title ?? '',
          confirmedRevision: nullable(extra.revision ?? ''),
          simulationId: nullable(extra.simId ?? '')
        },
        instrument,
        configuration: {
          ...c,
          function: fn,
          range: nullable(extra.range ?? ''),
          rangeSI: num(extra.rangeSI ?? ''),
          channel: nullable(extra.channel ?? ''),
          probeAttenuation: num(extra.probe ?? ''),
          coupling: nullable(extra.coupling ?? ''),
          inputImpedanceOhm: num(extra.impedance ?? ''),
          source: {
            waveform: nullable(extra.waveform ?? ''),
            frequencyHz: num(extra.frequency ?? ''),
            vpp: num(extra.vpp ?? ''),
            dcOffsetV: num(extra.offset ?? ''),
            resistanceOhm: num(extra.sourceR ?? ''),
            loadReference: nullable(extra.load ?? '')
          }
        },
        environment: {
          temperatureC: num(extra.temperature ?? ''),
          humidityPercent: num(extra.humidity ?? ''),
          warmUp: extra.warmup === 'yes' ? true : extra.warmup === 'no' ? false : null,
          conditionTag: nullable(extra.conditions ?? ''),
          notes: extra.environmentNotes ?? ''
        },
        origin,
        raw: num(raw),
        unit,
        reference: {
          type: referenceType,
          value: referenceType === 'none' ? null : num(refValue),
          unit: refUnit,
          source: referenceType === 'none' ? '' : refSource,
          method: refMethod,
          physicalId: nullable(extra.refPhysical ?? ''),
          independent: referenceType === 'characterized' && independent,
          uncertainty: referenceType === 'characterized' ? num(refU) : null
        },
        notes: extra.notes ?? ''
      });
      if (store.save(appendRecord(state, r))) {
        setEntry(false);
        setSelected(r.id);
        setStatus('mem_saved');
        setStep(1);
        setRaw('');
        setShowCorrected(false);
      }
    } catch {
      fail();
    }
  };
  const selected = state.records.find(r => r.id === selectedId) ?? state.records[0];
  const [analysisOpen,setAnalysisOpen]=useState(false);
  const estimate=useMemo(()=>{
    if(!selected)return null;
    try{return analyze(state.records,selected,demo?'synthetic-demo':'actual')}
    catch{return null} // No result is fabricated if numerical validation fails.
  },[state.records,selected,demo]);
  const diff = selected ? comparison(selected) : null,
    corrected = selected && estimate ? correctedValue(selected, estimate) : null;
  const recent = useMemo(()=>[...state.records].sort((a, b) => b.timestamp.localeCompare(a.timestamp)),[state.records]);
  const filtered = recent.filter(r => (!filters.instrument || r.instrument.id === filters.instrument) && (!filters.experiment || `${r.experiment.id ?? ''} ${r.experiment.title}`.toLowerCase().includes(filters.experiment.toLowerCase())) && (!filters.function || r.configuration.function === filters.function) && (!filters.range || (r.configuration.range ?? '').includes(filters.range)));
  const latest = recent.find(r => r.origin === 'actual');
  const val = (n: number | null | undefined) => n === null || n === undefined ? t('mem_unknown') : f.number(n, {
    maximumSignificantDigits: 10
  });
  const baseUnit = selected ? {
    voltage: 'V',
    current: 'A',
    resistance: 'Ω',
    frequency: 'Hz'
  }[units[selected.unit].family] : '';
  if (!store.ready) return <p role="status">{t('m0285')}</p>;
  return <>
 <h1>{t('mem_title')}</h1>{demo&&<p className="notice" data-testid="memory-demo-banner">{t('mem_demo')}</p>}<p className="notice">{t('mem_privacy')}</p>
 {store.blocked && <p role="alert">{t('mem_storage')}</p>}{(store.error || status === 'mem_error') && <p role="alert">{t(store.conflict?'mem_concurrent':'mem_error')}</p>}{status && status !== 'mem_error' && <p role="status">{t(status)}</p>}
 {!entry ? <>
 <button className="button" disabled={store.blocked} onClick={() => {
        if (!state.instruments.length) {
          setInstrumentPanelOpen(true);
          document.querySelector<HTMLInputElement>('#memory-instruments input')?.focus();
          return;
        }
        setEntry(true);
        setStep(1);
        setStatus('');
        setExtra({});
        setOrigin('');
        setInstrumentId('');
        setRaw('');
        setReferenceType('none');
        setRefValue('');
        setRefU('');
        setRefSource('');
        setRefMethod('');
        setIndependent(false);
        setFn('DCV');
        setUnit('V');
        setRefUnit('V');
      }}>{t('mem_record')}</button>
 {!state.instruments.length && <p className="caption">{t('p19_register_first')}</p>}
 {selected && <> <div className="grid two"><section className="card"><h2>{t('mem_latest')}</h2>{latest ? <p>{val(latest.raw)} {unitLabel(latest.unit)} · {latest.instrument.physicalId}</p> : <p>{t('p19_no_real')}</p>}</section><section className="card"><h2>{t('p19_evidence')}</h2><p>{estimate ? t(`mem_status_${estimate.state}`) : t('mem_status_insufficient')}</p>{!estimate?.canCorrect && <p>{t('mem_no_correction')}</p>}</section></div>
</>}
 <section className="card"><h2>{t('mem_recent')}</h2>{recent.length === 0 ? <p>{t('mem_empty')}</p> : recent.slice(0, 5).map(r => <p key={r.id}><button className="text-button" onClick={() => {
            setSelected(r.id);
            setShowCorrected(false);
          }}>{r.experiment.title || r.instrument.physicalId} · {val(r.raw)} {unitLabel(r.unit)}</button> · {t(`mem_${r.origin}`)} · {f.dateTime(new Date(r.timestamp), {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })} {r.timestampBasis !== 'measurement' && <span>{t('mem_entry_time')}</span>}</p>)}</section>
 </> : <section className="card" data-testid="memory-entry"><h2>{t(`mem_step${step}`)}</h2>
 {step === 1 && <div className="grid two">{choices('mem_instrument', instrumentId, setInstrumentId, [['', t('mem_unknown')], ...state.instruments.map(p => [p.id, p.physicalId] as const)])}{choices('mem_origin', origin, setOrigin, [['', t('mem_choose')], ...['actual', 'simulation', 'prediction', 'synthetic', 'unknown'].map(o => [o, t(`mem_${o}`)] as const)])}{choices('mem_function', fn, v => setFn(v as typeof fn), ['DCV', 'ACV', 'DCI', 'ACI', 'RES', 'Vpp', 'frequency'].map(v => [v, t(`mem_function_${v}`)]))}{text('mem_raw', raw, setRaw, 'number')}{unitSelect('mem_unit', unit, setUnit)}</div>}
 {step === 2 && <>{choices('mem_reference', referenceType, v => setReferenceType(v as typeof referenceType), (['none', 'theory', 'characterized'] as const).map(k => [k, t(`mem_${k}`)]))}{referenceType !== 'none' && <div className="grid two">{text('mem_ref_value', refValue, setRefValue, 'number')}{unitSelect('mem_ref_unit', refUnit, setRefUnit)}{text('mem_ref_source', refSource, setRefSource)}</div>}{referenceType === 'theory' && <p className="notice">{t('mem_no_correction')}</p>}{referenceType === 'characterized' && <>{text('mem_ref_method', refMethod, setRefMethod)}{text('mem_ref_uncertainty', refU, setRefU, 'number')}<label className="option"><input type="checkbox" checked={independent} onChange={e => setIndependent(e.target.checked)} />{t('mem_independent')}</label></>}</>}
 {step === 3 && <><p>{origin ? t(`mem_${origin}`) : t('mem_unknown')} · {raw} {unitLabel(unit)} · {t(`mem_${referenceType}`)}</p><p className="notice">{t('mem_limitations')}</p></>}
 <details><summary>{t('mem_advanced')}</summary><div className="grid two">{field('profile', 'mem_profile')}{field('title', 'mem_experiment')}{field('experimentId', 'mem_experiment_id')}{field('range', 'mem_range')}{field('rangeSI', 'mem_range_si', 'number')}{field('channel', 'mem_channel')}{field('probe', 'mem_probe', 'number')}{choices('mem_coupling', extra.coupling ?? '', v => setExtra({
            ...extra,
            coupling: v
          }), [['', t('mem_unknown')], ['AC', 'AC'], ['DC', 'DC']])}{field('impedance', 'mem_input_impedance', 'number')}{field('temperature', 'mem_temperature', 'number')}{field('humidity', 'mem_humidity', 'number')}{choices('mem_warmup', extra.warmup ?? '', v => setExtra({
            ...extra,
            warmup: v
          }), [['', t('mem_unknown')], ['yes', t('mem_yes')], ['no', t('mem_no')]])}{field('conditions', 'mem_conditions')}{field('environmentNotes', 'mem_environment_notes')}{field('time', 'mem_timestamp', 'datetime-local')}{choices('mem_waveform', extra.waveform ?? '', v => setExtra({
            ...extra,
            waveform: v
          }), [['', t('mem_unknown')], ...['sine', 'square', 'other'].map(v => [v, t(`mem_${v}`)] as const)])}{field('frequency', 'mem_frequency', 'number')}{field('vpp', 'mem_vpp', 'number')}{field('offset', 'mem_offset', 'number')}{field('sourceR', 'mem_source_r', 'number')}{choices('mem_load', extra.load ?? '', v => setExtra({
            ...extra,
            load: v
          }), [['', t('mem_unknown')], ['high-z', 'High-Z'], ['50-ohm', '50 Ω']])}{field('revision', 'mem_revision')}{field('simId', 'mem_sim_id')}</div></details>
 {text('mem_notes', extra.notes ?? '', v => setExtra({
        ...extra,
        notes: v
      }))}
 <div className="actions">{step > 1 && <button className="button secondary" onClick={() => setStep(step - 1)}>{t('mem_back')}</button>}{step < 3 ? <button className="button" disabled={step === 1 && (!instrumentId || !origin || num(raw) === null)} onClick={() => setStep(step + 1)}>{t('mem_next')}</button> : <button className="button" onClick={saveRecord}>{t('mem_save')}</button>}<button className="text-button" onClick={() => setEntry(false)}>{t('mem_cancel')}</button></div>
 </section>}
 <details id="memory-instruments" className="card" open={state.instruments.length === 0 || instrumentPanelOpen} onToggle={e=>setInstrumentPanelOpen(e.currentTarget.open)}><summary>{t('mem_instruments')} · {state.instruments.length}</summary>
 <ul>{state.instruments.map(p => <li key={p.id}>{p.physicalId} · {instruments.find(i => i.id === p.category)?.name}{p.model && ` · ${p.model}`} <button className="text-button" disabled={store.blocked || state.records.some(r => r.instrument.id === p.id)} onClick={() => setDeleting({
            kind: 'instrument',
            id: p.id
          })}>{t('mem_delete')}</button></li>)}</ul>
 <div className="grid two">{text('mem_physical', physicalId, setPhysical)}{choices('mem_category', category, v => setCategory(v as typeof category), instruments.map(i => [i.id, i.name]))}</div>
 <details><summary>{t('mem_advanced')}</summary>{text('mem_model', model, setModel)}{text('mem_university', university, setUniversity)}{text('mem_lab', laboratory, setLaboratory)}</details>
 <button className="button secondary" disabled={store.blocked || !physicalId.trim()} onClick={() => {
        try {
          const profile = profileSchema.parse({
            id: crypto.randomUUID(),
            physicalId,
            category,
            model: nullable(model),
            university: nullable(university),
            laboratory: nullable(laboratory)
          });
          if (store.save({
            ...state,
            instruments: [...state.instruments, profile]
          })) {
            setPhysical('');
            setInstrumentId(profile.id);
          }
        } catch {
          fail();
        }
      }}>{t('mem_register')}</button></details>
 {selected && <section className="card" data-testid="memory-comparison"><h2>{t('mem_raw')}</h2><p className="reading">{val(selected.raw)} {unitLabel(selected.unit)}</p><p>{selected.instrument.physicalId} · {selected.configuration.function} · {selected.configuration.range ?? t('mem_unknown')} · {t(`mem_${selected.origin}`)}</p><p>{t('mem_reference')}: {selected.reference.value === null ? t('mem_none') : `${val(selected.reference.value)} ${unitLabel(selected.reference.unit)} · ${t(`mem_${selected.reference.type}`)}`}</p>{diff && <p>{t('mem_compare')}: {val(diff.difference)} {baseUnit}</p>}
 {selected.notes && <section aria-label={t('mem_notes')} data-testid="memory-notes"><h3>{t('mem_notes')}</h3><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{selected.notes}</p></section>}
 <p>{estimate ? t(`mem_status_${estimate.state}`) : t('mem_status_insufficient')}</p>{!estimate?.canCorrect && <p className="notice">{t('mem_no_correction')}</p>}{estimate?.canCorrect && corrected === null && <p className="notice">{t('mem_outside_support')}</p>}<p>{t('mem_limitations')}</p><Link className="text-link" href={`/reflection/memory?record=${selected.id}`}>{t('mem_reflect')}</Link>
 <details data-testid="memory-analysis" open={analysisOpen} onToggle={e=>setAnalysisOpen(e.currentTarget.open)}><summary>{t('mem_analysis')}</summary>{analysisOpen && <><p>{t('mem_evidence_criteria')}</p><label className="option"><input type="checkbox" checked={demo} onChange={e => {
            setDemo(e.target.checked);
            setShowCorrected(false);
          }} />{t('mem_demo')}</label>{demo && <p className="notice">{t('mem_demo')}</p>}
 {estimate && <><dl><dt>{t('mem_n')}</dt><dd>{estimate.stats?.n ?? 0}</dd><dt>{t('mem_bias')}</dt><dd>{val(estimate.stats?.mean)}</dd><dt>{t('mem_sd')}</dt><dd>{val(estimate.stats?.std)}</dd><dt>{t('mem_se')}</dt><dd>{val(estimate.stats?.se)}</dd><dt>{t('mem_minmax')}</dt><dd>{val(estimate.stats?.min)} / {val(estimate.stats?.max)}</dd><dt>{t('mem_excluded')}</dt><dd>{estimate.excluded}</dd><dt>{t('mem_outliers')}</dt><dd>{estimate.outliers.length}</dd></dl>
 {estimate.linear && <p>{t('mem_gain_offset')}: {val(estimate.linear.gain)} / {val(estimate.linear.offset)} · {t('mem_residual')}: {val(estimate.linear.residualStd)}</p>}
 <label className="option"><input type="checkbox" disabled={!estimate.canCorrect || corrected === null} checked={showCorrected} onChange={e => setShowCorrected(e.target.checked)} />{t('mem_corrected')}</label>
 {showCorrected && estimate.canCorrect && <div className="notice" data-testid="memory-corrected"><p>{t('mem_correction')}: {corrected === null ? t('mem_unknown') : val(corrected - normalized(selected).measured)}</p><p>{t('mem_corrected_value')}: {val(corrected)} {baseUnit}</p><p>{t('mem_limitations')}</p></div>}
 {estimate.trend?.recheck && <p className="notice">{t('mem_trend_recheck')}</p>}
 {!!estimate.eligibleIds.length && <figure aria-label={t('mem_trend')}><figcaption>{t('mem_trend')}</figcaption><div style={{
              height: 220,
              minWidth: 0
            }}><ResponsiveContainer width="100%" height="100%"><LineChart data={state.records.filter(r => estimate!.eligibleIds.includes(r.id)).sort((a, b) => a.timestamp.localeCompare(b.timestamp)).map(r => ({
                  date: r.timestamp,
                  error: comparison(r)!.difference
                }))}><XAxis dataKey="date" hide /><YAxis tick={{fill:"var(--ink)"}} axisLine={{stroke:"var(--muted)"}} tickLine={{stroke:"var(--muted)"}} /><Tooltip /><Line dataKey="error" name={t('mem_compare')} stroke="var(--accent)" strokeWidth={2} dot /></LineChart></ResponsiveContainer></div><details><summary>{t('mem_history')}</summary><ul>{state.records.filter(r => estimate!.eligibleIds.includes(r.id)).map(r => <li key={r.id}>{r.timestamp}: {val(normalized(r).measured - normalized(r).reference!)} {baseUnit}</li>)}</ul></details></figure>}
 </>}
 </>}</details></section>}
 <details className="card" data-testid="memory-history" open={historyOpen} onToggle={e => setHistoryOpen(e.currentTarget.open)}><summary>{t('mem_history')}</summary>{historyOpen && <><div className="grid two">{choices('mem_filter_instrument', filters.instrument, v => setFilters({
            ...filters,
            instrument: v
          }), [['', t('mem_all')], ...state.instruments.map(p => [p.id, p.physicalId] as const)])}{text('mem_filter_experiment', filters.experiment, v => setFilters({
            ...filters,
            experiment: v
          }))}{choices('mem_filter_function', filters.function, v => setFilters({
            ...filters,
            function: v
          }), [['', t('mem_all')], ...['DCV', 'ACV', 'DCI', 'ACI', 'RES', 'Vpp', 'frequency'].map(v => [v, t(`mem_function_${v}`)] as const)])}{text('mem_filter_range', filters.range, v => setFilters({
            ...filters,
            range: v
          }))}</div><ul>{filtered.map(r => <li key={r.id}>{r.timestamp} · {r.instrument.physicalId} · {r.configuration.function} · {val(r.raw)} {unitLabel(r.unit)} · {t(`mem_${r.origin}`)} <button className="text-button" onClick={() => {
              setSelected(r.id);
              setShowCorrected(false);
            }}>{t('mem_selection')}</button> <button className="text-button" disabled={store.blocked} onClick={() => setDeleting({
              kind: 'record',
              id: r.id
            })}>{t('mem_delete')}</button></li>)}</ul></>}</details>
 <details className="card" data-testid="memory-data-tools"><summary>{t('p19_data_tools')}</summary><div className="actions"><button className="text-button" onClick={() => {
          try {
            download(exportMemory(state));
          } catch {
            fail();
          }
        }}>{t('mem_export')}</button><button className="text-button" onClick={() => {
          try {
            download(localStorage.getItem(MEMORY_KEY) ?? 'null');
          } catch {
            fail();
          }
        }}>{t('mem_original_export')}</button></div><label>{t('mem_import')}<input aria-label={t('mem_import')} type="file" accept="application/json,.json" disabled={store.blocked} onChange={async e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            if (file.size > 4000000) throw Error();
            store.save(importMemory(state, await file.text()));
          } catch {
            fail();
          }
        }} /></label><button className="text-button" onClick={()=>setDeleting({kind:'wipe',id:''})}>{t('mem_clear_all')}</button></details>{store.blocked && <button className="text-button" onClick={() => setDeleting({
        kind: 'recovery',
        id: ''
      })}>{t('mem_recover')}</button>}
 {deleting && <section className="notice" role="group" aria-label={t('mem_delete_confirm')}><p>{t('mem_delete_confirm')}</p><button className="button secondary" onClick={() => {
        if (deleting.kind === 'record') {
          if (store.save(removeRecord(state, deleting.id))) try {
            localStorage.removeItem(MEMORY_REFLECTION_PREFIX + deleting.id);
          } catch {
            fail();
          }
          ;
        } else if (deleting.kind === 'instrument') store.save({
          ...state,
          instruments: state.instruments.filter(p => p.id !== deleting.id)
        });else if(deleting.kind==='recovery')store.recover();else {store.wipe();setEntry(false);setExtra({});setRaw('');setPhysical('');setModel('');setUniversity('');setLaboratory('');setRefSource('');setRefMethod('');}
        setDeleting(null);
        setShowCorrected(false);
      }}>{t('mem_delete_yes')}</button><button className="text-button" onClick={() => setDeleting(null)}>{t('mem_cancel')}</button></section>}
 </>;
}
