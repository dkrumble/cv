import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

function getShiftStatus(liveData) {
  const { throughput, staffing } = liveData;
  let score = 0;
  const tp = throughput || {};
  ['decon', 'assembly', 'sterilization'].forEach(key => {
    const t = tp[key];
    if (!t) return;
    const pct = t.target ? t.current / t.target : 1;
    if (pct >= 0.95) score += 2;
    else if (pct >= 0.80) score += 1;
  });
  const st = staffing || {};
  Object.values(st).forEach(s => {
    const pct = s.scheduled ? s.clocked_in / s.scheduled : 1;
    if (pct >= 1) score += 2;
    else if (pct >= 0.85) score += 1;
  });
  const max = 6 + Object.keys(st).length * 2;
  const pct = score / max;
  if (pct >= 0.85) return 'green';
  if (pct >= 0.65) return 'amber';
  return 'red';
}

function getStatusLabel(s) {
  if (s === 'green') return 'On Pace';
  if (s === 'amber') return 'At Risk';
  return 'Critical';
}

function getShiftRemaining(start, end) {
  try {
    const now = new Date();
    const [eh, em] = end.split(':').map(Number);
    const endTime = new Date(now);
    endTime.setHours(eh, em, 0, 0);
    const diffMs = endTime - now;
    if (diffMs <= 0) return 'Shift ended';
    const h = Math.floor(diffMs / 3600000);
    const m = Math.floor((diffMs % 3600000) / 60000);
    return `${h}h ${m}m remaining`;
  } catch {
    return '';
  }
}

export default function TopBanner() {
  const { playbook, liveData } = useApp();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const fac = playbook?.facility || {};
  const status = getShiftStatus(liveData);
  const remaining = getShiftRemaining(liveData.shiftStart, liveData.shiftEnd);

  const staffing = liveData.staffing || {};
  const totalScheduled = Object.values(staffing).reduce((s, r) => s + (r.scheduled || 0), 0);
  const totalClockedIn = Object.values(staffing).reduce((s, r) => s + (r.clocked_in || 0), 0);
  const staffDiff = totalClockedIn - totalScheduled;

  const throughput = liveData.throughput || {};
  const belowTarget = Object.values(throughput).filter(t => t.target && t.current < t.target * 0.9).length;

  return (
    <div className="top-banner">
      <div>
        <div className="banner-facility">{fac.name || 'Facility Name'}</div>
        <div className="banner-dept">{fac.department || 'Sterile Processing Department'}</div>
      </div>

      <div className="banner-meta">
        <div className="banner-chip">
          <span className="banner-chip-label">Current Time</span>
          <span className="banner-chip-value">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="banner-chip">
          <span className="banner-chip-label">Date</span>
          <span className="banner-chip-value">{now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
        <div className="banner-chip">
          <span className="banner-chip-label">Shift</span>
          <span className="banner-chip-value">{liveData.shift || 'Day'}</span>
        </div>
        <div className="banner-chip">
          <span className="banner-chip-label">Shift Remaining</span>
          <span className="banner-chip-value">{remaining}</span>
        </div>
        <div className="banner-chip">
          <span className="banner-chip-label">Staff On Floor</span>
          <span className="banner-chip-value" style={{ color: staffDiff < 0 ? 'var(--amber-light)' : 'var(--green-light)' }}>
            {totalClockedIn} / {totalScheduled}
          </span>
        </div>
        {belowTarget > 0 && (
          <div className="badge badge-amber" style={{ alignSelf: 'center' }}>
            {belowTarget} zone{belowTarget > 1 ? 's' : ''} below target
          </div>
        )}
      </div>

      <div className="banner-status">
        <div className={`status-pill ${status}`}>
          <div className={`status-dot status-${status}`} />
          {getStatusLabel(status)}
        </div>
      </div>
    </div>
  );
}
