import { useApp } from '../../context/AppContext';

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
      <span className="text-muted text-sm">{label}</span>
      <span className="text-sm font-bold">{value ?? '—'}</span>
    </div>
  );
}

function exportPDF(playbook) {
  import('jspdf').then(({ jsPDF }) => {
    import('jspdf-autotable').then(() => {
      const doc = new jsPDF();
      const fac = playbook.facility || {};
      const bm  = playbook.benchmarks || {};

      // Header
      doc.setFillColor(13, 43, 78);
      doc.rect(0, 0, 220, 28, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text(fac.name || 'SPD Playbook', 14, 12);
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(fac.department || '', 14, 20);
      doc.setTextColor(0, 0, 0);

      let y = 36;

      // Facility info
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.text('Facility Information', 14, y); y += 6;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      const facilityRows = [
        ['Location', fac.location || ''],
        ['Bed Count', String(fac.bedCount || '')],
        ['Manager', fac.manager || ''],
        ['Email', fac.email || ''],
        ['Created', fac.createdDate || ''],
      ];
      doc.autoTable({
        startY: y,
        head: [['Field', 'Value']],
        body: facilityRows,
        theme: 'striped',
        headStyles: { fillColor: [14, 116, 144] },
        margin: { left: 14 },
      });
      y = doc.lastAutoTable.finalY + 8;

      // Org structure
      const org = playbook.orgStructure;
      if (org?.shifts?.length) {
        doc.setFontSize(13);
        doc.setFont(undefined, 'bold');
        doc.text('Organizational Structure', 14, y); y += 4;
        const orgRows = [];
        org.shifts.forEach(s => {
          s.roles.forEach(r => {
            orgRows.push([s.name, r.title, String(r.count), r.notes || '']);
          });
        });
        doc.autoTable({
          startY: y,
          head: [['Shift', 'Role', 'Count', 'Notes']],
          body: orgRows,
          theme: 'striped',
          headStyles: { fillColor: [14, 116, 144] },
          margin: { left: 14 },
        });
        y = doc.lastAutoTable.finalY + 8;
      }

      // Benchmarks
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.text('Benchmarks', 14, y); y += 4;
      const bmRows = [
        ['Decon — Loads/hr', String(bm.decon?.loadsPerHour || '')],
        ['Decon — Cycle Time', `${bm.decon?.cycleTime_minutes || ''} min`],
        ['Assembly — Trays/hr/person', String(bm.assembly?.traysPerHourPerPerson || '')],
        ['Sterilization — Loads/hr/autoclave', String(bm.sterilization?.loadsPerHourPerAutoclave || '')],
        ['Cost/Case — Labor', `$${bm.costPerCase?.labor || ''}`],
        ['Cost/Case — Materials', `$${bm.costPerCase?.materials || ''}`],
        ['Cost/Case — Utilities', `$${bm.costPerCase?.utilities || ''}`],
      ];
      doc.autoTable({
        startY: y,
        head: [['Benchmark', 'Value']],
        body: bmRows,
        theme: 'striped',
        headStyles: { fillColor: [14, 116, 144] },
        margin: { left: 14 },
      });
      y = doc.lastAutoTable.finalY + 8;

      // Workflows
      const wfs = playbook.workflows || [];
      if (wfs.length) {
        doc.setFontSize(13);
        doc.setFont(undefined, 'bold');
        doc.text('Workflows', 14, y); y += 4;
        const wfRows = wfs.map(w => [w.name, w.description?.slice(0, 120) + (w.description?.length > 120 ? '…' : '')]);
        doc.autoTable({
          startY: y,
          head: [['Workflow', 'Description']],
          body: wfRows,
          theme: 'striped',
          headStyles: { fillColor: [14, 116, 144] },
          columnStyles: { 1: { cellWidth: 120 } },
          margin: { left: 14 },
        });
      }

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`${fac.name || 'SPD'} Playbook  •  Generated ${new Date().toLocaleDateString()}  •  Page ${i} of ${pageCount}`, 14, 290);
      }

      const name = (fac.name || 'SPD').replace(/\s+/g, '_');
      const date = new Date().toISOString().slice(0, 10);
      doc.save(`playbook_${name}_${date}.pdf`);
    });
  });
}

export default function Phase6({ playbook, onEdit }) {
  const { exportPlaybookJSON } = useApp();
  const fac = playbook.facility || {};
  const org = playbook.orgStructure || {};
  const zones = playbook.zones || [];
  const workflows = playbook.workflows || [];
  const bm = playbook.benchmarks || {};

  return (
    <div>
      <div className="wizard-phase-title">Phase 6: Review & Export</div>
      <div className="wizard-phase-subtitle">Review your complete playbook and export as JSON or PDF.</div>

      <div className="dashboard-grid grid-2 mb-4">
        {/* Facility card */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <span className="card-title">Facility Overview</span>
            <button className="btn btn-sm btn-ghost" onClick={() => onEdit(0)}>Edit</button>
          </div>
          <SummaryRow label="Facility" value={fac.name} />
          <SummaryRow label="Department" value={fac.department} />
          <SummaryRow label="Location" value={fac.location} />
          <SummaryRow label="Beds" value={fac.bedCount} />
          <SummaryRow label="Manager" value={fac.manager} />
          <SummaryRow label="Email" value={fac.email} />
          <SummaryRow label="Created" value={fac.createdDate} />
        </div>

        {/* Org card */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <span className="card-title">Org Structure</span>
            <button className="btn btn-sm btn-ghost" onClick={() => onEdit(1)}>Edit</button>
          </div>
          <SummaryRow label="Total FTE" value={org.totalFTE} />
          <SummaryRow label="Shifts Defined" value={org.shifts?.length} />
          {org.shifts?.map((s, i) => (
            <SummaryRow key={i} label={`${s.name} Shift`} value={`${s.roles?.reduce((acc, r) => acc + (r.count || 0), 0)} FTE (${s.roles?.length} roles)`} />
          ))}
        </div>

        {/* Zones card */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <span className="card-title">Zones & Equipment</span>
            <button className="btn btn-sm btn-ghost" onClick={() => onEdit(2)}>Edit</button>
          </div>
          <SummaryRow label="Zones Defined" value={zones.length} />
          {zones.map((z, i) => (
            <SummaryRow key={i} label={z.name} value={`${z.equipment?.length || 0} equipment item${z.equipment?.length !== 1 ? 's' : ''}`} />
          ))}
        </div>

        {/* Benchmarks card */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <span className="card-title">Benchmarks Snapshot</span>
            <button className="btn btn-sm btn-ghost" onClick={() => onEdit(4)}>Edit</button>
          </div>
          <SummaryRow label="Decon Loads/hr" value={bm.decon?.loadsPerHour} />
          <SummaryRow label="Assembly Trays/hr/person" value={bm.assembly?.traysPerHourPerPerson} />
          <SummaryRow label="Sterilization Loads/hr/autoclave" value={bm.sterilization?.loadsPerHourPerAutoclave} />
          <SummaryRow label="Target Cost/Case" value={`$${((bm.costPerCase?.labor || 0) + (bm.costPerCase?.materials || 0) + (bm.costPerCase?.utilities || 0)).toFixed(2)}`} />
        </div>
      </div>

      {/* Workflows */}
      <div className="card mb-4">
        <div className="flex items-center justify-between mb-3">
          <span className="card-title">Workflows ({workflows.length})</span>
          <button className="btn btn-sm btn-ghost" onClick={() => onEdit(3)}>Edit</button>
        </div>
        {workflows.length === 0
          ? <span className="text-muted text-sm">No workflows defined.</span>
          : workflows.map((w, i) => (
              <div key={i} className="py-2" style={{ borderBottom: i < workflows.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div className="font-bold text-sm">{w.name}</div>
                {w.description && (
                  <div className="text-xs text-muted mt-1" style={{ whiteSpace: 'pre-line', maxHeight: 60, overflow: 'hidden' }}>
                    {w.description.slice(0, 200)}{w.description.length > 200 ? '…' : ''}
                  </div>
                )}
              </div>
            ))
        }
      </div>

      {/* Export actions */}
      <div className="card" style={{ background: 'var(--navy)', borderColor: 'var(--teal)' }}>
        <div className="card-title mb-3">Export Playbook</div>
        <div className="flex gap-3 flex-wrap">
          <button className="btn btn-primary btn-lg" onClick={exportPlaybookJSON}>
            ⬇ Download JSON
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => exportPDF(playbook)}>
            ⬇ Download PDF
          </button>
        </div>
        <div className="text-xs text-muted mt-3">
          JSON is importable by the Capacity Planning Dashboard. PDF is formatted for printing and distribution.
        </div>
      </div>
    </div>
  );
}
