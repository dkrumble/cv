import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Phase1 from './Phase1_FacilityBasics';
import Phase2 from './Phase2_OrgStructure';
import Phase3 from './Phase3_ZonesEquipment';
import Phase4 from './Phase4_Workflows';
import Phase5 from './Phase5_Benchmarks';
import Phase6 from './Phase6_Review';

const PHASES = [
  { label: 'Facility Basics',    short: 'Facility' },
  { label: 'Org Structure',      short: 'Org' },
  { label: 'Zones & Equipment',  short: 'Zones' },
  { label: 'Workflows',          short: 'Workflows' },
  { label: 'Benchmarks',         short: 'Benchmarks' },
  { label: 'Review & Export',    short: 'Review' },
];

export default function PlaybookBuilder() {
  const { playbook, setPlaybook } = useApp();
  const [phase, setPhase] = useState(0);

  const setFacility     = (v) => setPlaybook(p => ({ ...p, facility:      v }));
  const setOrgStructure = (v) => setPlaybook(p => ({ ...p, orgStructure:  v }));
  const setZones        = (v) => setPlaybook(p => ({ ...p, ...v }));
  const setWorkflows    = (v) => setPlaybook(p => ({ ...p, ...v }));
  const setBenchmarks   = (v) => setPlaybook(p => ({ ...p, ...v }));

  const canNext = phase < PHASES.length - 1;
  const canPrev = phase > 0;

  return (
    <div>
      {/* Stepper */}
      <div className="wizard-stepper">
        {PHASES.map((p, i) => (
          <div key={i} className="wizard-step">
            <button
              className={`wizard-step-num ${i < phase ? 'done' : i === phase ? 'active' : 'pending'}`}
              onClick={() => setPhase(i)}
              title={p.label}
            >
              {i < phase ? '✓' : i + 1}
            </button>
            <span className={`wizard-step-label ${i === phase ? 'active' : ''}`}>{p.short}</span>
            {i < PHASES.length - 1 && <div className="wizard-connector" />}
          </div>
        ))}
      </div>

      {/* Phase content */}
      <div className="wizard-phase">
        {phase === 0 && <Phase1 data={playbook.facility || {}} onChange={setFacility} />}
        {phase === 1 && <Phase2 data={playbook.orgStructure || {}} onChange={setOrgStructure} />}
        {phase === 2 && <Phase3 data={{ zones: playbook.zones || [] }} onChange={setZones} />}
        {phase === 3 && <Phase4 data={{ workflows: playbook.workflows || [] }} onChange={setWorkflows} />}
        {phase === 4 && <Phase5 data={{ benchmarks: playbook.benchmarks || {} }} onChange={setBenchmarks} />}
        {phase === 5 && <Phase6 playbook={playbook} onEdit={(p) => setPhase(p)} />}

        <div className="wizard-actions">
          <button className="btn btn-secondary" onClick={() => setPhase(p => p - 1)} disabled={!canPrev}>
            ← Previous
          </button>
          <span className="text-muted text-sm">Phase {phase + 1} of {PHASES.length} — {PHASES[phase].label}</span>
          {phase < PHASES.length - 1
            ? <button className="btn btn-primary" onClick={() => setPhase(p => p + 1)}>Next →</button>
            : <span />
          }
        </div>
      </div>
    </div>
  );
}
