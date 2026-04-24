import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';

const SCENARIOS = [
  { label: 'Call in 1 more tech', deconDelta: 0, assemblyDelta: 1, timeDelta: 0, deconDown: 0 },
  { label: 'Run 1 hour longer',   deconDelta: 0, assemblyDelta: 0, timeDelta: 1, deconDown: 0 },
  { label: 'Decon down 30 min',   deconDelta: 0, assemblyDelta: 0, timeDelta: 0, deconDown: 30 },
  { label: 'Custom',              deconDelta: 0, assemblyDelta: 0, timeDelta: 0, deconDown: 0 },
];

function computeProjection({ liveData, playbook, staffAdj, timeAdj, deconDownMin }) {
  const tp   = liveData.throughput || {};
  const bm   = playbook?.benchmarks || {};
  const st   = liveData.staffing || {};

  // Staff on floor
  const assemblyStaff = (st['Assembly Tech']?.clocked_in || 0) + staffAdj;
  const deconStaff    = st['Decon Tech']?.clocked_in || 0;

  // Throughput calcs
  const traysPerHrPerPerson = bm.assembly?.traysPerHourPerPerson || 6;
  const deconLoadsPerHr     = tp.decon?.current || 14;
  const assemblyTPH         = Math.max(0, assemblyStaff * traysPerHrPerPerson);

  // Bottleneck: assembly can't outpace decon
  const effectiveTPH  = Math.min(assemblyTPH, deconLoadsPerHr * 12); // rough: 1 load ≈ 12 trays
  const effectiveDecon = Math.max(0, deconLoadsPerHr - (deconDownMin / 60) * deconLoadsPerHr);

  // Shift remaining hours
  const shiftEndParts = (liveData.shiftEnd || '15:30').split(':').map(Number);
  const now = new Date();
  const shiftEnd = new Date(now);
  shiftEnd.setHours(shiftEndParts[0], shiftEndParts[1], 0, 0);
  const hoursLeft = Math.max(0, (shiftEnd - now) / 3600000) + timeAdj;

  // Current backlog
  const lastEntry    = (liveData.hourlyTimeline || []).slice(-1)[0];
  const currentBacklog = lastEntry?.backlog ?? 165;

  // Projected completions
  const projectedCompletion = effectiveTPH * hoursLeft;
  const projectedBacklog    = Math.max(0, Math.round(currentBacklog - projectedCompletion));

  // Cost impact
  const laborRate = bm.costPerCase?.labor || 32;
  const costImpact = staffAdj * hoursLeft * laborRate * 0.25; // rough estimate

  // Equipment impact
  const assemblyUtil = assemblyStaff > 0
    ? Math.min(1, assemblyStaff / (Object.keys(liveData.equipment?.assembly || {}).length || 10))
    : 0;

  const timeToClear = effectiveTPH > 0 ? (currentBacklog / effectiveTPH).toFixed(1) : '∞';

  return {
    assemblyStaff,
    effectiveTPH: effectiveTPH.toFixed(1),
    projectedCompletion: Math.round(projectedCompletion),
    projectedBacklog,
    hoursLeft: hoursLeft.toFixed(1),
    costImpact: costImpact.toFixed(2),
    timeToClear,
    bottleneck: assemblyTPH > deconLoadsPerHr * 12 ? 'Decon' : 'Assembly',
  };
}

export default function WhatIfScenario() {
  const { liveData, playbook } = useApp();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [staffAdj, setStaffAdj] = useState(0);
  const [timeAdj, setTimeAdj]   = useState(0);
  const [deconDown, setDeconDown] = useState(0);

  const scenario = SCENARIOS[scenarioIdx];
  const isCustom = scenarioIdx === 3;

  const effectiveStaffAdj  = isCustom ? staffAdj  : scenario.assemblyDelta;
  const effectiveTimeAdj   = isCustom ? timeAdj   : scenario.timeDelta;
  const effectiveDeconDown = isCustom ? deconDown : scenario.deconDown;

  const result = useMemo(() =>
    computeProjection({ liveData, playbook, staffAdj: effectiveStaffAdj, timeAdj: effectiveTimeAdj, deconDownMin: effectiveDeconDown }),
    [liveData, playbook, effectiveStaffAdj, effectiveTimeAdj, effectiveDeconDown]
  );

  const baseResult = useMemo(() =>
    computeProjection({ liveData, playbook, staffAdj: 0, timeAdj: 0, deconDownMin: 0 }),
    [liveData, playbook]
  );

  const backlogDiff = result.projectedBacklog - baseResult.projectedBacklog;

  return (
    <div className="card section-gap">
      <div className="card-header">
        <span className="section-title">What-If Scenario Builder</span>
      </div>

      {/* Scenario selector */}
      <div className="flex gap-2 flex-wrap mb-4">
        {SCENARIOS.map((s, i) => (
          <button
            key={i}
            className={`btn btn-sm ${scenarioIdx === i ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => { setScenarioIdx(i); if (i !== 3) { setStaffAdj(0); setTimeAdj(0); setDeconDown(0); } }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Custom controls */}
      {isCustom && (
        <div className="card card-sm mb-4" style={{ background: 'var(--surface-3)' }}>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Assembly Staff Adjustment</label>
              <div className="flex items-center gap-2">
                <input type="range" min={-4} max={5} step={1} value={staffAdj} onChange={e => setStaffAdj(parseInt(e.target.value))} />
                <span className="text-sm font-bold" style={{ minWidth: 30, color: staffAdj > 0 ? 'var(--green-light)' : staffAdj < 0 ? 'var(--red-light)' : 'var(--text-muted)' }}>
                  {staffAdj > 0 ? '+' : ''}{staffAdj}
                </span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Extra Hours</label>
              <div className="flex items-center gap-2">
                <input type="range" min={0} max={4} step={0.5} value={timeAdj} onChange={e => setTimeAdj(parseFloat(e.target.value))} />
                <span className="text-sm font-bold" style={{ minWidth: 40 }}>+{timeAdj}h</span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Decon Down Time</label>
              <div className="flex items-center gap-2">
                <input type="range" min={0} max={120} step={15} value={deconDown} onChange={e => setDeconDown(parseInt(e.target.value))} />
                <span className="text-sm font-bold" style={{ minWidth: 50 }}>{deconDown} min</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scenario parameters summary */}
      {!isCustom && (
        <div className="flex gap-3 flex-wrap mb-4">
          {scenario.assemblyDelta !== 0 && <span className="badge badge-blue">Assembly staff: {scenario.assemblyDelta > 0 ? '+' : ''}{scenario.assemblyDelta}</span>}
          {scenario.timeDelta    !== 0 && <span className="badge badge-blue">+{scenario.timeDelta}h shift extension</span>}
          {scenario.deconDown    !== 0 && <span className="badge badge-amber">Decon down {scenario.deconDown} min</span>}
        </div>
      )}

      {/* Results */}
      <div className="dashboard-grid grid-3">
        <div className="card card-sm text-center" style={{ borderTop: '2px solid var(--teal)' }}>
          <div className="metric-label">Projected Cases Completed</div>
          <div className="metric-big" style={{ fontSize: 24, color: 'var(--teal-light)' }}>{result.projectedCompletion}</div>
          <div className="text-xs text-muted">in {result.hoursLeft}h remaining</div>
        </div>
        <div className="card card-sm text-center" style={{ borderTop: `2px solid ${backlogDiff < 0 ? 'var(--green)' : backlogDiff > 0 ? 'var(--red)' : 'var(--border)'}` }}>
          <div className="metric-label">Projected Backlog</div>
          <div className="metric-big" style={{ fontSize: 24, color: backlogDiff <= 0 ? 'var(--green-light)' : 'var(--red-light)' }}>
            {result.projectedBacklog}
          </div>
          <div className="text-xs" style={{ color: backlogDiff < 0 ? 'var(--green-light)' : backlogDiff > 0 ? 'var(--red-light)' : 'var(--text-muted)' }}>
            {backlogDiff === 0 ? 'No change' : backlogDiff < 0 ? `${backlogDiff} improvement` : `+${backlogDiff} worse`}
          </div>
        </div>
        <div className="card card-sm text-center" style={{ borderTop: '2px solid var(--amber)' }}>
          <div className="metric-label">Time to Clear Backlog</div>
          <div className="metric-big" style={{ fontSize: 24, color: 'var(--amber-light)' }}>{result.timeToClear}h</div>
          <div className="text-xs text-muted">at {result.effectiveTPH} trays/hr</div>
        </div>
      </div>

      <div className="divider" />
      <div className="flex gap-4 flex-wrap">
        <div>
          <span className="text-muted text-xs">Cost Impact: </span>
          <span className="text-sm font-bold" style={{ color: parseFloat(result.costImpact) > 0 ? 'var(--amber-light)' : 'var(--green-light)' }}>
            {parseFloat(result.costImpact) > 0 ? '+' : ''}${result.costImpact}
          </span>
        </div>
        <div>
          <span className="text-muted text-xs">Bottleneck: </span>
          <span className="text-sm font-bold color-amber">{result.bottleneck}</span>
        </div>
        <div>
          <span className="text-muted text-xs">Assembly Staff: </span>
          <span className="text-sm font-bold">{result.assemblyStaff} on floor</span>
        </div>
      </div>
    </div>
  );
}
