import { useMemo, useState } from 'react';
import useToolResult from '../../../utils/useToolResult';
import RangeControl from '../shared/RangeControl';
import Metric from '../shared/Metric';
import Insight from '../shared/Insight';
import VisualizationContainer from '../shared/VisualizationContainer';
import PresetBar from '../shared/PresetBar';
import AdvancedDisclosure from '../shared/AdvancedDisclosure';
import Warning from '../shared/Warning';
import ShareResultFoundation from '../ShareResultFoundation';
import { RETRY_PRESSURE_THRESHOLDS, simulateRetry, type RetryInputs, type RetryStrategy, type Idempotency } from './retryRateModels';
import './retry-rate-ux.css';

const ACCENT = '#F7933C'; const label = { display: 'block' as const, font: '700 .76rem Poppins, sans-serif', textTransform: 'uppercase' as const, letterSpacing: '.06em', color: 'var(--k-text-muted)', marginBottom: '.4rem' };
const scenarios: { label: string; values: Partial<RetryInputs> }[] = [
  { label: 'No retries', values: { maxAttempts: 1 } },
  { label: 'Current · immediate', values: { originalRps: 140, failureRate: 55, failureDuration: 6, maxAttempts: 4, strategy: 'immediate', jitter: false, retryBudgetPercent: 100 } },
  { label: 'Safer · bounded jitter', values: { originalRps: 140, failureRate: 55, failureDuration: 6, maxAttempts: 3, strategy: 'exponential', initialDelay: 1, multiplier: 2, maxDelay: 8, jitter: true, retryBudgetPercent: 25 } },
  { label: 'Aggressive', values: { originalRps: 220, failureRate: 75, failureDuration: 8, maxAttempts: 6, strategy: 'immediate', jitter: false, retryBudgetPercent: 100 } },
];
const base: RetryInputs = { originalRps: 140, failureRate: 55, failureDuration: 6, maxAttempts: 4, strategy: 'immediate', initialDelay: 1, multiplier: 2, maxDelay: 8, jitter: false, retryBudgetPercent: 100, capacity: 260, errorKind: 'transient', idempotency: 'yes' };
export default function RetryStormSimulator() {
  const [input, setInput] = useState<RetryInputs>(base); const [active, setActive] = useState<string | null>('Current · immediate');
  const update = <K extends keyof RetryInputs>(key: K, value: RetryInputs[K]) => { setInput((old) => ({ ...old, [key]: value })); setActive(null); };
  const apply = (values: Partial<RetryInputs>, name: string) => { setInput((old) => ({ ...old, ...values })); setActive(name); };
  useToolResult(JSON.stringify(input));
  const model = useMemo(() => simulateRetry(input), [input]);
  const comparison = useMemo(() => simulateRetry({ ...input, strategy: 'exponential', jitter: true, maxAttempts: Math.min(input.maxAttempts, 3), retryBudgetPercent: Math.min(input.retryBudgetPercent, 25) }), [input]);
  const max = Math.max(...model.ticks.map((x) => x.total), ...comparison.ticks.map((x) => x.total), input.capacity, 1); const w = 640; const h = 190; const bar = w / model.ticks.length;
  const pressure = ({
    severe: ['danger', 'Severe retry pressure'],
    risk: ['warn', 'Recovery risk'],
    near: ['warn', 'Near capacity'],
    low: ['good', 'Low pressure'],
  } as const)[model.pressure];
  const action = model.totalRetry === 0 && model.pressure !== 'low'
    ? `Original traffic alone ${model.peak > input.capacity ? 'exceeds simulated capacity' : 'leaves little or no headroom'}. Review baseline load and service capacity before adding retries.`
    : input.errorKind === 'non-retryable' ? 'This model treats the error as non-retryable. Resolve the request or API semantics before automating another attempt.'
    : input.idempotency !== 'yes' ? 'Review whether repeating this operation can repeat side effects before enabling automated retries.'
    : input.maxAttempts === 1 ? 'Keep retries disabled unless the API documents a retryable failure and repeating the operation is safe.'
    : model.pressure === 'near' ? 'Allow more headroom for traffic spikes. Test fewer attempts or a tighter retry budget against real dependency limits.'
    : model.pressure !== 'low' ? 'Test fewer attempts, a bounded retry budget, and exponential backoff with jitter against your real dependency limits.'
    : 'Keep the policy bounded and test it with the API’s documented retryable errors and recovery behavior.';
  const comparisonPeak = Math.round(comparison.peak);
  const comparisonLesson = comparison.peak < model.peak ? 'The bounded policy lowers the modeled peak.' : comparison.peak > model.peak ? 'The bounded policy raises the modeled peak in this scenario; inspect the timing rather than assuming it is safer.' : 'Both policies reach the same modeled peak; backoff and jitter alone do not guarantee spare capacity.';
  const totalAttempts = Math.round(model.totalOriginal + model.totalRetry);
  const peak = `${Math.round(model.peak)} req/s against ${input.capacity} req/s simulated capacity`;
  const retryReason = model.totalRetry > 0 ? `Failed requests created about ${Math.round(model.totalRetry).toLocaleString('en-US')} extra attempts over 24 seconds.` : input.errorKind === 'non-retryable' ? 'No retries are scheduled for a non-retryable error in this model.' : input.maxAttempts === 1 ? 'One total attempt means the original request only; there are no retries.' : input.failureRate === 0 ? 'No modeled failures means no follow-up retries.' : 'The configured retry budget prevents additional attempts in this scenario.';
  const reason = `${retryReason} Peak traffic reached ${peak}.`;
  return <div className="retry-storm retry-rate-workspace">
    <p className="retry-rate-purpose">A failing service can receive even more traffic from retries. Try a scenario and watch the extra attempts grow.</p>
    <p style={label}>Try a retry scenario</p><PresetBar presets={scenarios} activeLabel={active} onSelect={apply} accent={ACCENT} />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '1rem' }}>
      <RangeControl label="Original traffic" value={input.originalRps} onChange={(v) => update('originalRps', v)} min={10} max={500} step={10} formatValue={(v) => `${v} req/s`} accent={ACCENT}/>
      <RangeControl label="Failure rate during outage" value={input.failureRate} onChange={(v) => update('failureRate', v)} min={0} max={100} step={5} formatValue={(v) => `${v}%`} accent={ACCENT}/>
      <RangeControl label="Failure duration" value={input.failureDuration} onChange={(v) => update('failureDuration', v)} min={1} max={12} step={1} formatValue={(v) => `${v} sec`} accent={ACCENT}/>
      <RangeControl label="Total attempts per request" value={input.maxAttempts} onChange={(v) => update('maxAttempts', v)} min={1} max={6} step={1} formatValue={(v) => `${v} total · ${v - 1} retries`} accent={ACCENT}/>
    </div>
    <div className="retry-rate-result"><Insight what={`${model.totalOriginal.toLocaleString('en-US')} original requests became about ${totalAttempts.toLocaleString('en-US')} attempts — ${pressure[1].toLowerCase()}. Dotted comparison line: ${comparisonPeak} requests per second peak with bounded backoff and jitter.`} why={reason} tip={action}/></div>
    {input.idempotency !== 'yes' && <Warning level="warn" title="Automated retries need review">Repeating this operation may repeat side effects. The simulator cannot infer idempotency.</Warning>}
    <p className="retry-rate-note">Policy: {input.strategy === 'immediate' ? 'retry immediately' : input.strategy === 'fixed' ? 'wait a fixed delay' : 'increase the wait between attempts'} · jitter {input.strategy !== 'immediate' && input.jitter ? 'on' : 'off'} · retry budget {input.retryBudgetPercent}% of original traffic. Outage: {input.failureDuration}s; modeled window: 24s.</p>
    <VisualizationContainer minHeight={220} minContentWidth={480}><svg viewBox={`0 0 ${w} ${h + 24}`} style={{ width: '100%', maxWidth: `${w}px`, height: 'auto' }} role="img" aria-label={`Original traffic plus retry attempts, stacked over 24 seconds. Peak ${Math.round(model.peak)} requests per second against ${input.capacity} simulated capacity; ${pressure[1].toLowerCase()}. Dotted comparison line: ${comparisonPeak} requests per second peak with bounded backoff and jitter.`}><line x1="0" x2={w} y1={h - input.capacity / max * h} y2={h - input.capacity / max * h} stroke="var(--k-text-muted)" strokeDasharray="4 4"/>{model.ticks.map((tick, i) => <g key={i}><title>{`${i}s: ${tick.original} original + ${Math.round(tick.retry)} retries = about ${Math.round(tick.total)} attempts`}</title><rect x={i * bar} y={h - tick.original / max * h} width={Math.max(2,bar-2)} height={tick.original / max * h} fill={ACCENT}/><rect x={i * bar} y={h - tick.total / max * h} width={Math.max(2,bar-2)} height={tick.retry / max * h} fill="#ef4444"/>{[0,6,12,18,23].includes(i) && <text x={i*bar+bar/2} y={h+18} textAnchor="middle" fontSize="16" fill="var(--k-text-muted)">{i}s</text>}</g>)}<polyline data-retry-comparison points={comparison.ticks.map((tick, i) => `${i * bar + bar / 2},${h - tick.total / max * h}`).join(' ')} fill="none" stroke="var(--k-text)" strokeWidth="2.5" strokeDasharray="3 3" /></svg></VisualizationContainer>
    <div className="retry-rate-legend"><span>🟧 Original attempts</span><span>🟥 Retry attempts</span><span>┄ Simulated capacity</span><span>··· Bounded policy comparison</span></div>
    <p className="retry-rate-note">Stack height = total attempts per second. Retry attempts are extra work, not new unique user requests. On narrow screens, scroll the chart sideways to read the timeline.</p>
    <p className="retry-rate-comparison"><strong>Compare the same outage:</strong> current peak {Math.round(model.peak)} req/s → bounded policy {comparisonPeak} req/s. {comparisonLesson} The comparison also caps total attempts at 3 and retry budget at 25%; it is not a jitter-only test.</p>
    {input.jitter && input.strategy !== 'immediate' && <p className="retry-rate-note">The chart shows expected traffic per second. Jitter spreads retries, but shorter waits can make more attempts overlap during the outage. The peak can rise. Try fewer attempts or a smaller retry budget to limit work.</p>}
    <AdvancedDisclosure summary="Retry policy: backoff, jitter, budget and safety">
    <div style={{ margin: '1rem 0' }}><span style={label}>Backoff strategy</span><div role="group" aria-label="Backoff strategy" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>{(['immediate','fixed','exponential'] as RetryStrategy[]).map((item) => <button type="button" key={item} aria-pressed={input.strategy === item} onClick={() => update('strategy', item)} style={{ border: `1px solid ${input.strategy === item ? ACCENT : 'var(--k-border)'}`, background: input.strategy === item ? `color-mix(in srgb, ${ACCENT} 12%, var(--k-bg))` : 'var(--k-bg)', color: 'var(--k-text)', borderRadius: '.5rem', padding: '.45rem .7rem', font: '700 .75rem Poppins, sans-serif', cursor: 'pointer' }}>{item === 'immediate' ? 'Immediate' : item === 'fixed' ? 'Fixed delay' : 'Exponential'}</button>)}</div></div>
    <RangeControl label="Initial delay" value={input.initialDelay} onChange={(v) => update('initialDelay', v)} min={0} max={5} step={1} formatValue={(v) => `${v} sec`} accent={ACCENT}/><RangeControl label="Backoff multiplier" value={input.multiplier} onChange={(v) => update('multiplier', v)} min={1} max={3} step={.5} formatValue={(v) => `${v}×`} accent={ACCENT}/><RangeControl label="Maximum delay" value={input.maxDelay} onChange={(v) => update('maxDelay', v)} min={1} max={16} step={1} formatValue={(v) => `${v} sec`} accent={ACCENT}/><RangeControl label="Retry budget" value={input.retryBudgetPercent} onChange={(v) => update('retryBudgetPercent', v)} min={0} max={100} step={5} formatValue={(v) => `${v}% of original traffic`} accent={ACCENT}/><RangeControl label="Simulated capacity" value={input.capacity} onChange={(v) => update('capacity', v)} min={20} max={700} step={10} formatValue={(v) => `${v} req/s`} accent={ACCENT}/>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '.75rem', marginBottom: '1rem' }}><label style={{ fontSize: '.82rem', color: 'var(--k-text)' }}> <input type="checkbox" checked={input.jitter} disabled={input.strategy === 'immediate'} onChange={(e) => update('jitter', e.target.checked)} /> Add jitter</label><label style={{ fontSize: '.82rem', color: 'var(--k-text)' }}> Operation idempotent? <select value={input.idempotency} onChange={(e) => update('idempotency', e.target.value as Idempotency)}><option value="yes">Yes</option><option value="no">No</option><option value="unknown">Unknown</option></select></label><label style={{ fontSize: '.82rem', color: 'var(--k-text)' }}> Error type <select value={input.errorKind} onChange={(e) => update('errorKind', e.target.value as RetryInputs['errorKind'])}><option value="transient">Transient / retryable</option><option value="non-retryable">Non-retryable</option></select></label></div>
    <p className="retry-rate-note">Backoff delays the next attempt. Jitter spreads waits uniformly from 35% to 100% of that delay, rounded to the nearest second. A short wait can round to zero. Idempotent means repeating the operation does not repeat its intended side effect.</p>
    </AdvancedDisclosure>
    <p style={{ fontSize: '.78rem', lineHeight: 1.5, color: 'var(--k-text-muted)' }}>Educational 24-second recovery model. It sends original traffic each second, fails the configured share only during the outage, and schedules bounded retry waves. It does not reproduce latency, timeouts, SDK policies, error-specific retry rules, traffic distributions or production capacity. Retries at multiple layers can multiply work further; this model represents one retrying layer.</p>
    <AdvancedDisclosure summary="Supporting metrics and safer-policy comparison">
    <div className="supporting-metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: '.7rem', marginTop: '1rem' }}><Metric label="Load amplification" value={`${model.amplification.toFixed(1)}×`} sublabel="peak vs original" color={pressure[0] === 'danger' ? '#ef4444' : pressure[0] === 'warn' ? ACCENT : '#22c55e'}/><Metric label="Retry traffic" value={`${Math.round(model.totalRetry)}`} sublabel="24-second model"/><Metric label="Peak retry wave" value={`${Math.round(model.peakRetry)} req/s`}/><Metric label="Recovery pressure" value={pressure[1]}/><Metric label="Bounded policy peak" value={`${Math.round(comparison.peak)} req/s`} sublabel="bounded exponential + jitter"/></div>
    <p className="retry-rate-note">The comparison keeps the same traffic and failure settings while using bounded exponential backoff with jitter. It illustrates this scenario, not a promise about production recovery.</p>
    <p className="retry-rate-note">Pressure uses peak traffic: low below {RETRY_PRESSURE_THRESHOLDS.near * 100}% of capacity, near capacity through 100%, recovery risk above 100%, and severe above {RETRY_PRESSURE_THRESHOLDS.severe * 100}%. These bands are guides for this model.</p>
    </AdvancedDisclosure>
    <ShareResultFoundation monster="toolooo" contentType="tool" slug="retry-storm-simulator" title="Retry Storm Simulator" result={{ summary: `Educational retry model: ${input.strategy}${input.jitter && input.strategy !== 'immediate' ? ' + jitter' : ''}, ${input.maxAttempts} total attempts, ${model.amplification.toFixed(1)}× peak load amplification. ${pressure[1]} at ${peak}, including ${Math.round(model.peakRetry)} req/s in the largest retry wave. Bounded policy comparison: ${comparisonPeak} req/s peak for the same outage. ${comparisonLesson}` }}/>
  </div>;
}
