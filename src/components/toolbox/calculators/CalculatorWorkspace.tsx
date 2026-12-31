import { fuelModes, fuelLabel, fuelValue, type FuelMode } from './fuel-units';
import { concreteQuoteGroups, extraConcreteSections } from './concrete-purchase.ts';
import { useEffect, useId, useRef, useState } from 'react';
import { plans, projectEstimate } from './plans';
import Diagram from './Diagram';
import { connections, type Transfer } from './connections';
import ShareResultFoundation from '../ShareResultFoundation';
import { trackToolResult } from '../../../utils/analytics';
import {
  estimate,
  FieldError,
  factor,
  scaled,
  unitLabel,
  type Calculator,
  type Estimate,
  type Field,
  type Row,
} from './measurement';
import './workspace.css';

const models = import.meta.glob<Calculator>('./*-calculator.ts', { eager: true, import: 'default' });
// One result per calculator per document, including discarded and reopened copies.
const measuredCalculators = new Set<string>();
type Entry = { text: string; metric: boolean; fuelMode?: FuelMode };
const currencies = ['USD', 'CAD', 'GBP', 'EUR', 'AUD', 'NZD'];
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });

function clock(n:number) {return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function elapsed(seconds:number) {
  const n = Math.round(Math.abs(seconds));
  const pad = (value:number) => String(value).padStart(2, '0');
  return (seconds < 0 ? '−' : '') + pad(Math.floor(n/3600)) + ':' + pad(Math.floor(n/60)%60) + ':' + pad(n%60);
}
function day(n:number){return new Date(n*86400000).toISOString().slice(0,10)}
function display(row: Row, metric: boolean, currency: string) {
  const [, value, unit] = row;
  if(unit==='hms') return elapsed(value);
  if(unit==='probability') return String(Number(value.toPrecision(7)));
  if(unit==='date') return day(value);
  if(unit==='duration') return clock(value);
  if (value === 1 && (unit === 'days' || unit === 'hours')) return '1 ' + unit.slice(0, -1);
  if (unit === 'Ω') return value.toLocaleString('en', { maximumSignificantDigits: 9 }) + ' Ω';
  if (unit === 'money')
    return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' })
      .format(value)
      .replace('\u00a0', ' ');
  const n = value * factor(unit, metric);
  const rounded = n !== 0 && Math.abs(n) < 0.001 ? n.toPrecision(2) : number.format(n);
  return [rounded, unitLabel(unit, metric, currency)].filter(Boolean).join(' ');
}

type Snapshot = Transfer & { metric: boolean; currency: string };
export default function CalculatorWorkspace({
  slug,
  title,
  snapshot,
}: {
  slug: string;
  title: string;
  snapshot?: Snapshot;
}) {
  const id = useId();
  const plan = plans[slug];
  const [extended, setExtended] = useState(snapshot?.extended ?? false);
  const [link, setLink] = useState<Snapshot | null>(null);
  const spec = models['./' + slug + '.ts'];
  const isVat = slug === 'uk-vat-calculator';
  const isGST = slug === 'gst-calculator';
  const fixedCurrency = isGST ? 'AUD' : slug === 'sales-tax-calculator' ? 'USD' : (isVat || slug === 'stamp-duty-calculator' || slug === 'redundancy-pay-calculator') ? 'GBP' : slug === 'canada-sales-tax-calculator' ? 'CAD' : undefined;
  const defaultCurrency = fixedCurrency ?? (slug === 'mortgage-overpayment-calculator' ? 'GBP' : 'USD');
  const [currency, setCurrency] = useState(snapshot?.currency ?? defaultCurrency);
  const isFuel = slug === 'fuel-cost-calculator';
  const isPay = slug === 'hourly-to-salary-calculator';
  const [fuelMode, setFuelMode] = useState<FuelMode>('us');
  const [metric, setMetric] = useState(snapshot?.metric ?? false);
  const [draft, setDraft] = useState<Record<string, Entry>>(() => {
    const fields: Record<string, Entry> = {};
    if (snapshot) {
      for (const [key, value] of Object.entries(snapshot.values))
        fields[key] = { text: String(value), metric: false };
      for (const key of snapshot.required) fields[key] = { text: '', metric: false };
    }
    return fields;
  });
  const [visibleSections, setVisibleSections] = useState<number[]>([]);
  function changeSection(number: number, add: boolean) {
    const section = extraConcreteSections.find((entry) => entry.number === number)!;
    setDraft((current) => {
      const next = { ...current };
      if (add) next[section.active] = { text: '1', metric: false };
      else for (const key of [section.active, ...section.fields.map((f) => f.key)]) delete next[key];
      return next;
    });
    setVisibleSections((current) => add ? [...current, number] : current.filter((n) => n !== number));
  }
  const [saved, setSaved] = useState<Estimate | null>(null);
  const [message, setMessage] = useState('');
  const [inputNotice, setInputNotice] = useState('');
  const edited = useRef(false);
  useEffect(() => {
    if (slug !== 'percentage-calculator') return;
    const modes = ['percent-of', 'part-as-percent', 'percent-change', 'undo-increase', 'undo-discount', 'percentage-points'];
    const selectMode = () => {
      const mode = modes.indexOf(location.hash.slice(1)) + 1;
      if (mode) setDraft(current => ({...current, mode: {text:String(mode), metric:false}}));
    };
    selectMode();
    window.addEventListener('hashchange', selectMode);
    return () => window.removeEventListener('hashchange', selectMode);
  }, [slug]);
  const values = Object.fromEntries(
    [...spec.fields, ...(plan?.fields ?? [])].map((f) => {
      const entry = draft[f.key];
      return [
        f.key,
        !entry
          ? f.initial
          : entry.text.trim() === ''
            ? NaN
            : entry.fuelMode
              ? fuelValue(Number(entry.text), f.unit, entry.fuelMode, true)
              : Number(entry.text) / factor(f.unit, entry.metric),
      ];
    }),
  );
  let result: Estimate | undefined;
  function fieldLabel(f: Field) {
    let label = isPay && f.key === 'rate' && values.basis === 1 ? 'Annual salary' : f.label;
    if (slug === 'mpg-calculator' && /^(miles|fuel)\d/.test(f.key)) {
      const pair = [[],['mi','US gal'],['mi','UK gal'],['km','L'],['mi','L']][values.units];
      label += ' (' + pair[f.key.startsWith('miles') ? 0 : 1] + ')';
    }
    if (slug === 'cubic-yard-calculator') {
      if (f.key === 'length' && values.shape === 2) label = 'Diameter';
      if (f.key === 'width' && values.shape === 0.5) label = 'Perpendicular height';
    }
    return label;
  }
  let fieldError: FieldError | undefined;
  let error = '';
  try {
    const text = Object.fromEntries(spec.fields.filter(f => f.literal !== undefined)
      .map(f => [f.key, draft[f.key]?.text ?? f.literal!]));
    result = extended && plan ? projectEstimate(spec, plan, values) : estimate(spec, values, text);
  } catch (e) {
    error = e instanceof Error ? e.message : 'Check the measurements.';
    if (e instanceof FieldError) {
      const field = [...spec.fields, ...(plan?.fields ?? [])].find(f => f.key === e.key);
      if (field) {
        fieldError = e;
        error = field.kind ? e.message : fieldLabel(field) + ': ' + e.message;
      }
    }
  }

  useEffect(() => {
    if (!edited.current) return;
    edited.current = false;
    if (result && spec && !measuredCalculators.has(slug) && trackToolResult(slug)) {
      measuredCalculators.add(slug);
    }
  });

  function renderField(f: Field) {
    if (f.visible && !f.visible(values)) return null;
    const unit = f.choices ? '' : isFuel ? fuelLabel(f.unit, fuelMode, currency) : unitLabel(f.unit, metric, currency);
    const label = fieldLabel(f);
    const invalid = fieldError?.key === f.key ? fieldError : undefined;
    const feedback = invalid ? {
      'aria-invalid': true,
      'aria-labelledby': id + '-invalid-label',
      'aria-describedby': id + '-recovery',
    } as const : {};
    const entry = draft[f.key];
    const converted = isFuel ? fuelValue(values[f.key], f.unit, fuelMode, false) : values[f.key] * factor(f.unit, metric);
    const value = !entry && !Number.isFinite(values[f.key]) ? '' :
      entry && ((isFuel ? entry.fuelMode === fuelMode : entry.metric === metric) || !scaled(f.unit) || !Number.isFinite(values[f.key]))
        ? entry.text
        : String(Number(converted.toPrecision(8)));
    const change = (text: string) => {
      edited.current = true;
      const next = { ...draft, [f.key]: { text, metric, fuelMode: isFuel ? fuelMode : undefined } };
      if (slug === 'gpa-calculator') {
        if (f.key.startsWith('letter') && text !== '-1') next['points' + f.key.slice(6)] = {text, metric:false};
        if (f.key.startsWith('points')) next['letter' + f.key.slice(6)] = {text:'-1', metric:false};
      }
      if (slug === 'watts-to-amps-calculator') {
        if (f.key === 'preset' && Number(text)) {
          next.volts = { text, metric: false };
          next.model = { text: [208, 400, 480].includes(Number(text)) ? '3' : '2', metric: false };
        } else if (f.key === 'volts' || f.key === 'model') {
          next.preset = { text: '0', metric: false };
        }
      }
      if (slug === 'mpg-calculator' && f.key === 'units') {
        const scales = (mode:number) => [mode===3 ? 1.609344 : 1, [0,3.785411784,4.54609,1,1][mode]];
        const [oldDistance,oldFuel]=scales(values.units);
        const [distance,fuel]=scales(Number(text));
        for(let n=1;n<=8;n++){
          for(const [key,scale] of [['miles'+n,distance/oldDistance],['fuel'+n,oldFuel/fuel]] as const){
            if(Number.isFinite(values[key])) next[key]={text:String(Number((values[key]*scale).toPrecision(14))),metric:false};
          }
        }
      }
      if (f.key === 'region' && (isGST || slug === 'mortgage-affordability-calculator')) {
        setCurrency((isGST ? ['','AUD','NZD'] : ['','USD','CAD','GBP'])[Number(text)]);
        setSaved(null);
      }
      if (f.key === 'method' && slug === 'apr-calculator') {
        setCurrency(text === '2' ? 'GBP' : 'USD');
        setSaved(null);
      }
      if (slug === 'cubic-yard-calculator' && f.key === 'material') {
        next.density = {text:String([2000,2700,2100,500,2800,2600,2500][Number(text)]),metric:false};
      }
      if (isPay && f.key === 'basis') {
        const paidHours = values.hours * values.weeks;
        const amount = Number(text) ? values.rate * paidHours : values.rate / paidHours;
        next.rate = { text: paidHours > 0 && Number.isFinite(amount) ? String(amount) : '', metric };
      }
      setDraft(next);
      setMessage('');
      setInputNotice('');
    };
    return (
      <label key={f.key} data-dimension={f.key === 'length' || f.key === 'width' || undefined}>
        <span id={invalid ? id + '-invalid-label' : undefined}>
          {label}
          {unit && <span className="calc-unit"> ({unit})</span>}
        </span>
        {f.multiline ? (
          <textarea autoComplete="off" spellCheck={false} rows={4} maxLength={16000}
            value={entry?.text ?? f.literal} onChange={e=>change(e.target.value)} />
        ) : f.literal !== undefined ? (
          <input type="text" autoComplete="off" spellCheck={false} autoCapitalize="none"
            maxLength={128} value={entry?.text ?? f.literal} onChange={e=>change(e.target.value)} />
        ) : f.choices ? (
          <select {...feedback} value={value} onChange={(e) => change(e.target.value)}>
            {f.choices.map(([n, label]) => (
              <option key={n} value={n}>
                {label}
              </option>
            ))}
          </select>
        ) : f.kind ? (
          <input {...feedback} type={f.kind} step={slug === 'time-calculator' ? 1 : undefined} min={f.kind==='date'?'1900-01-01':undefined} max={f.kind==='date'?'9999-12-31':undefined}
            value={!Number.isFinite(values[f.key])?'':f.kind==='date'?day(values[f.key]):slug === 'time-calculator' ? elapsed(values[f.key]*60) : clock(values[f.key])}
            onChange={e=>change(e.target.value ? String(e.target.valueAsNumber/(f.kind==='date'?86400000:60000)) : '')}/>
        ) : (
          <input
            {...feedback}
            type="number"
            inputMode="decimal"
            step={f.integer ? 1 : 'any'}
            min={f.min ?? 0}
            value={value}
            onChange={(e) => change(e.target.value)}
          />
        )}
        {invalid && <span className="calc-recovery" id={id + '-recovery'}>{invalid.message}</span>}
      </label>
    );
  }
  const settings = spec.fields.slice(spec.core).filter((f) => !f.visible || f.visible(values));
  const rows = result ? [result.headline, ...(result.summaryRows ?? []), ...result.rows] : [];
  const split = result?.split;
  const total = split?.parts.reduce((sum, [, value]) => sum + value, 0) ?? 0;
  const previous = saved ? [saved.headline, ...(saved.summaryRows ?? []), ...saved.rows] : [];
  const comparisonRows = [...rows, ...previous.filter(([label]) => !rows.some((row) => row[0] === label))];
  const summary = [
    extended && plan ? plan.title : spec.prompt,
    ...rows.map((row) => row[0] + ': ' + display(row, metric, currency)),
    ...(result?.localDetails ? [] : (result?.details ?? []).map(([k,v])=> k + ': ' + v)),
    result?.action,
  ].join('\n');
  const links = result && !snapshot ? connections(slug, values, extended) : [];
  const shareResult = result && (
    <ShareResultFoundation
          monster="toolooo"
          contentType="tool"
          slug={slug}
          title={title}
          result={{ summary, linkedTool: !!snapshot }}
        />
  );
  const purchase = slug === 'concrete-calculator' && extended;
  const primary = result?.details?.find(([label]) => label === result.primaryDetail);
  const breakdown = result && (
    <table>
      <caption className="sr-only">Estimate breakdown</caption>
      <thead><tr>
        <th scope="col">{saved ? 'Item' : 'Breakdown'}</th>
        {saved && <th scope="col">Saved</th>}
        <th scope="col">{saved ? 'Now' : 'Estimate'}</th>
      </tr></thead>
      <tbody>{(saved ? comparisonRows : primary ? rows : result.rows).map((row) => {
        const baseline = previous.find(([label]) => label === row[0]);
        return <tr key={row[0]}>
          <th scope="row">{row[0]}</th>
          {saved && <td>{baseline ? display(baseline, metric, currency) : '—'}</td>}
          <td>{rows.includes(row) ? display(row, metric, currency) : '—'}</td>
        </tr>;
      })}
      {[...new Set([...(result.details ?? []), ...(saved?.details ?? [])].map(([label])=>label))].filter(label => saved || label !== primary?.[0]).map(label => (
        <tr key={label}>
          <th scope="row">{label}</th>
          {saved && <td>{saved.details?.find(([k])=>k===label)?.[1] ?? '—'}</td>}
          <td>{result.details?.find(([k])=>k===label)?.[1] ?? '—'}</td>
        </tr>
      ))}
      </tbody>
    </table>
  );
  const drawing =
    result?.diagram ??
    (result && !extended && values.length && values.width && (slug !== 'cubic-yard-calculator' || values.shape===1)
      ? { width: values.length, height: values.width, label: 'Measured rectangle' }
      : undefined);

  return (
    <section className="calc-workspace" aria-labelledby={id}>
      <h2 id={id}>{spec.prompt}</h2>
      <p>
        {snapshot?.reason ?? spec.hint ?? 'Edit the example values and check prices before using the estimate.'}
      </p>
      <div className="calc-columns">
        <div className="calc-form">
          <div className="calc-options">
            {isFuel ? (
              <label>
                Units
                <select value={fuelMode} onChange={(event) => {
                  const mode = event.target.value as FuelMode;
                  setFuelMode(mode);
                  setMetric(mode !== 'us');
                  setInputNotice('');
                }}>
                  {Object.entries(fuelModes).map(([mode, text]) => <option key={mode} value={mode}>{text}</option>)}
                </select>
              </label>
            ) : spec.fields.some((f) => scaled(f.unit)) && (
              <label>
                Units
                <select
                  value={metric ? 'metric' : 'us'}
                  onChange={(e) => {
                    setMetric(e.target.value === 'metric');
                    setInputNotice('');
                  }}
                >
                  <option value="us">US customary</option>
                  <option value="metric">Metric</option>
                </select>
              </label>
            )}
            {!fixedCurrency && [...spec.fields, ...(plan?.fields ?? [])].some(f => f.unit === 'money' || unitLabel(f.unit, false, '').startsWith('/')) && (
              <label>
                Currency
                <select
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    setSaved(null);
                    setMessage('');
                    setInputNotice('Currency changed. Enter local prices. No exchange rate was applied.');
                  }}
                >
                  {currencies.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="calc-fields">
            {spec.fields
              .slice(0, spec.core)
              .filter((f) => !extended || f.key !== 'box')
              .map(renderField)}
          </div>
          {settings.length > 0 && (
            <details className="calc-settings" open={snapshot ? true : undefined}>
              <summary>
                Adjust estimate assumptions
                <span className="calc-preview">
                  {settings
                    .map((f) => f.label)
                    .join(' · ')}
                </span>
              </summary>
              <div className="calc-fields">{settings.map(renderField)}</div>
            </details>
          )}
          {plan && <label className="calc-switch">
            <input
              type="checkbox"
              checked={extended}
              onChange={(e) => {
                setExtended(e.target.checked);
                setSaved(null);
                setMessage('');
                setInputNotice('');
              }}
            />{' '}
            {plan.title}
          </label>}
          {extended && plan && (
            <>
              <p className="calc-notes">{plan.notes}</p>
              {slug === 'concrete-calculator' ? (
                <>
                  <div className="calc-fields">{renderField(plan.fields[0])}</div>
                  {visibleSections.map((number) => (
                    <fieldset className="calc-settings" key={number}>
                      <legend>Section {number}</legend>
                      <div className="calc-fields">
                        {extraConcreteSections.find((section) => section.number === number)!.fields
                          .filter((f, i) => i !== 2 || values['sectionShape' + number] !== 2)
                          .map(renderField)}
                      </div>
                      <button type="button" onClick={() => {
                        changeSection(number, false);
                        document.getElementById(id + '-add-section')?.focus();
                      }}>Remove section {number}</button>
                    </fieldset>
                  ))}
                  <button id={id + '-add-section'} type="button" aria-disabled={visibleSections.length >= extraConcreteSections.length}
                    onClick={() => {
                      const next = extraConcreteSections.find((section) => !visibleSections.includes(section.number));
                      if (next) changeSection(next.number, true);
                    }}>Add measured section</button>
                </>
              ) : <div className="calc-fields">{plan.fields.map(renderField)}</div>}
              {slug === 'concrete-calculator' && concreteQuoteGroups.map((group) => (
                <details className="calc-settings" key={group.title}>
                  <summary>{group.title}</summary>
                  <div className="calc-fields">{group.fields.map(renderField)}</div>
                </details>
              ))}
            </>
          )}
          <button
            type="button"
            className="k-button k-button--secondary"
            onClick={() => {
              edited.current = false;
              setDraft({});
              setExtended(false);
              setSaved(null);
              setMetric(false);
              setFuelMode('us');
              setCurrency(defaultCurrency);
              setMessage('');
              setInputNotice(saved ? 'Example restored. Comparison cleared.' : 'Example restored.');
            }}
          >
            Reset example
          </button>
          <p className="calc-status" role="status">
            {inputNotice}
          </p>
        </div>
        <div className="calc-result" role="group" aria-label="Estimate">
          <div aria-live="polite" aria-atomic="true">
            {result ? (
              <>
                <span>{primary?.[0] ?? result.headline[0]}</span>
                <strong className="calc-value">{primary?.[1] ?? display(result.headline, metric, currency)}</strong>
              </>
            ) : (
              <p>{error}</p>
            )}
          </div>
          {result && (
            <>
              {result.wheels && <figure className="calc-diagram"><figcaption>Current and new profiles at the same scale</figcaption>
                <svg viewBox="0 0 320 146" aria-hidden="true">{result.wheels.map((wheel,i,all)=>{
                  const scale=68/Math.max(...all.map(w=>w.d));
                  return <g key={i} transform={'translate('+(80+160*i)+' 73)'} stroke="currentColor"><circle r={wheel.d*scale} fill="currentColor" fillOpacity=".16"/><circle r={wheel.rim*scale} fill="var(--k-bg-card)"/></g>
                })}</svg></figure>}
              {result.bands && <figure className="calc-diagram"><figcaption>{result.bands.map(b=>b.name).join(' · ')}</figcaption>
                <svg viewBox="0 0 320 76" aria-hidden="true"><path d="M0 38H320" stroke="currentColor" strokeWidth="5"/><rect x="36" y="9" width="248" height="58" rx="15" fill="#e8cf9d" stroke="currentColor"/>
                  {result.bands.map((band,i,all)=><rect key={i} x={i===all.length-1?245:60+i*34} y="9" width="16" height="58" fill={band.color} stroke="#302719"/>)}</svg></figure>}
              {result.plots?.map(({label,points,shade})=>(
                <figure className="calc-plot" key={label}>
                  <svg viewBox="0 0 300 150" aria-hidden="true">
                    <polygon points={(shade ?? points).join(' ')} fill="currentColor" opacity=".18" />
                    <polyline points={points.join(' ')} fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
              {!purchase && drawing && <Diagram diagram={drawing} metric={metric} />}
              {result.alternateDiagram && <details className="calc-settings">
                <summary>See the other orientation</summary>
                <Diagram diagram={result.alternateDiagram} metric={metric} />
              </details>}
              {purchase && result.summaryRows && (
                <dl className="calc-purchase-summary" aria-live="polite">
                  {result.summaryRows.map((row) => <div key={row[0]}><dt>{row[0]}</dt><dd>{display(row, metric, currency)}</dd></div>)}
                </dl>
              )}
              {purchase && <><p className="calc-action">{result.action}</p>{shareResult}</>}
              {result.cash && (
                <figure className="calc-flow">
                  <figcaption>Year-end balance · years 1–{result.cash.length}</figcaption>
                  <div aria-hidden="true">
                    {result.cash.map((amount, i, all) => (
                      <span
                        key={i}
                        style={{
                          height: (Math.abs(amount) / Math.max(1, ...all.map(Math.abs))) * 50 + '%',
                          top: '50%',
                          transform: amount >= 0 ? 'translateY(-100%)' : undefined,
                        }}
                      />
                    ))}
                  </div>
                </figure>
              )}
              {result.cash && (
                <details className="calc-settings">
                  <summary>Year-end balances</summary>
                  <ol>
                    {result.cash.map((value, i) => (
                      <li key={i}>
                        Year {i + 1} · {display(['', value, 'money'], metric, currency)}
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              {split && total > 0 && (
                <figure className="calc-split">
                  <figcaption>{split.label}</figcaption>
                  <div className="calc-bar" aria-hidden="true">
                    {split.parts.map(([label, value]) => (
                      <span key={label} style={{ flexGrow: value / total }} />
                    ))}
                  </div>
                  <ul>
                    {split.parts.map((row) => (
                      <li key={row[0]}>
                        {row[0]} · {display(row, metric, currency)}
                      </li>
                    ))}
                  </ul>
                </figure>
              )}
              {purchase ? (
                <details className="calc-settings">
                  <summary>Purchase quantities, fees and alternative offers</summary>
                  {drawing && <Diagram diagram={drawing} metric={metric} />}
                  {breakdown}
                </details>
              ) : breakdown}
              {!purchase && <p className="calc-action">{result.action}</p>}
              {!plan && <p className="calc-limit"><strong>Assumptions and limits</strong>{spec.limit}</p>}
              <button
                type="button"
                className="k-button k-button--secondary"
                onClick={() => {
                  setSaved(saved ? null : result!);
                  setMessage(saved ? 'Comparison cleared.' : 'Estimate saved here. Edit a value to compare.');
                }}
              >
                {saved ? 'Clear comparison' : 'Compare with this estimate'}
              </button>
            </>
          )}
          <p className="calc-status" role="status">
            {message}
          </p>
        </div>
      </div>
      <details className="calc-settings">
        <summary>Formula, assumptions and source</summary>
        {extended && plan && (
          <>
            <p>{plan.notes}</p>
            <strong>Basic estimate only</strong>
          </>
        )}
        <p>{spec.formula}</p>
        {plan && <p>{spec.limit}</p>}
        {isVat && (
          <p>
            <a href="https://www.gov.uk/guidance/vat-guide-notice-700">
              HMRC VAT Notice 700 · invoice rounding
            </a>
          </p>
        )}
        {isFuel && (
          <p>
            <a href="https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=101046#page=19">NIST · US measures</a>
            {' · '}
            <a href="https://www.legislation.gov.uk/ukpga/1985/72/schedule/1">UK Weights and Measures Act · imperial gallon</a>
          </p>
        )}
        {slug === 'compound-interest-calculator' && (
          <p><a href="https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator">Investor.gov · compound interest</a></p>
        )}
        <a href={spec.source[1]}>{spec.source[0]}</a>
        {spec.references?.map(([name,url]) => <p key={url}><a href={url}>{name}</a></p>)}
      </details>
      {links.length > 0 && !link && (
        <details className="calc-settings">
          <summary>Use these measurements in another calculator</summary>
          <p>
            Open a separate working copy here. Only these values, units and currency carry over. Other
            sections, exclusions and allowances stay here.
          </p>
          {links.map((option) => (
            <div className="calc-link" key={option.action ?? option.slug}>
              <p>{option.reason}</p>
              <p>
                {Object.entries(option.values)
                  .map(([key, n]) => {
                    const field = [...models['./' + option.slug + '.ts'].fields, ...(plans[option.slug]?.fields ?? [])]
                      .find((f) => f.key === key)!;
                    return field.label + ' ' + (field.choices?.find(([value]) => value === n)?.[1] ?? display(['', n, field.unit], metric, currency));
                  })
                  .join(' · ')}
              </p>
              <button type="button" onClick={() => setLink({ ...option, currency, metric })}>
                {option.action ?? 'Use in ' + option.title}
              </button>
            </div>
          ))}
        </details>
      )}
      {link && (
        <div className="calc-link">
          <strong>{link.title} · separate snapshot</strong>
          <p>Changes above do not update this copy.</p>
          <CalculatorWorkspace key={link.action ?? link.slug} slug={link.slug} title={link.title} snapshot={link} />
          <button type="button" onClick={() => setLink(null)}>
            Discard working copy
          </button>
        </div>
      )}
      {!purchase && shareResult}
    </section>
  );
}
