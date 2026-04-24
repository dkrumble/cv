import { useRef } from 'react';
import { useApp } from '../../context/AppContext';
import TopBanner from './TopBanner';
import StaffingBoard from './StaffingBoard';
import ThroughputCards from './ThroughputCards';
import BottleneckHeatMap from './BottleneckHeatMap';
import CostPerCase from './CostPerCase';
import WhatIfScenario from './WhatIfScenario';
import HourlyTimeline from './HourlyTimeline';

export default function Dashboard() {
  const { importPlaybook, liveData, setLiveData } = useApp();
  const fileRef = useRef(null);

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const ok = importPlaybook(ev.target.result);
      alert(ok ? 'Playbook imported successfully!' : 'Failed to import — check the file format.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const shiftOptions = ['Day', 'Evening', 'Night', 'Weekend'];

  return (
    <div>
      {/* Import controls */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex gap-3 items-center">
          <span className="text-muted text-sm">Shift:</span>
          <select
            className="form-select"
            style={{ maxWidth: 130 }}
            value={liveData.shift || 'Day'}
            onChange={e => setLiveData(l => ({ ...l, shift: e.target.value }))}
          >
            {shiftOptions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <span className="text-muted text-sm">Start:</span>
          <input
            className="form-input"
            type="time"
            style={{ maxWidth: 110 }}
            value={liveData.shiftStart || '07:00'}
            onChange={e => setLiveData(l => ({ ...l, shiftStart: e.target.value }))}
          />
          <span className="text-muted text-sm">End:</span>
          <input
            className="form-input"
            type="time"
            style={{ maxWidth: 110 }}
            value={liveData.shiftEnd || '15:30'}
            onChange={e => setLiveData(l => ({ ...l, shiftEnd: e.target.value }))}
          />
        </div>
        <div className="flex gap-3">
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
            ⬆ Import Playbook JSON
          </button>
        </div>
      </div>

      <TopBanner />
      <StaffingBoard />
      <ThroughputCards />

      <div className="dashboard-grid grid-2 section-gap">
        <BottleneckHeatMap />
        <WhatIfScenario />
      </div>

      <CostPerCase />
      <HourlyTimeline />
    </div>
  );
}
