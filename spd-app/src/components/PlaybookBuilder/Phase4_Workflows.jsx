import { useState } from 'react';

const DEFAULT_WORKFLOWS = [
  {
    name: 'Routine Instrument Reprocessing',
    description: '',
    placeholder: 'Describe the step-by-step workflow from dirty instrument receipt through case-cart delivery to OR...',
  },
  {
    name: 'Emergency/Expedited Cases',
    description: '',
    placeholder: 'Describe the escalation path for urgent OR requests and expedited processing...',
  },
  {
    name: 'Equipment Malfunction Response',
    description: '',
    placeholder: 'Describe what happens if a washer goes down, who is notified, and the backup process...',
  },
  {
    name: 'Quality Assurance / Audit',
    description: '',
    placeholder: 'Describe daily checks, weekly compliance reviews, BI/CI testing schedule...',
  },
  {
    name: 'Staffing Contingencies',
    description: '',
    placeholder: 'Describe call-out procedures, float pool usage, cross-training roles...',
  },
];

export default function Phase4({ data, onChange }) {
  const workflows = data.workflows?.length
    ? data.workflows
    : DEFAULT_WORKFLOWS.map(w => ({ name: w.name, description: w.description }));
  const [newName, setNewName] = useState('');

  const setWorkflows = (w) => onChange({ ...data, workflows: w });

  const updateWorkflow = (i, field, value) =>
    setWorkflows(workflows.map((w, idx) => idx === i ? { ...w, [field]: value } : w));

  const addWorkflow = () => {
    const name = newName.trim();
    if (!name) return;
    setWorkflows([...workflows, { name, description: '' }]);
    setNewName('');
  };

  const removeWorkflow = (i) => setWorkflows(workflows.filter((_, idx) => idx !== i));

  return (
    <div>
      <div className="wizard-phase-title">Phase 4: Workflows & Processes</div>
      <div className="wizard-phase-subtitle">Document your standard operating procedures for each workflow category.</div>

      {workflows.map((wf, i) => {
        const placeholder = DEFAULT_WORKFLOWS.find(d => d.name === wf.name)?.placeholder || '';
        return (
          <div key={i} className="card mb-4">
            <div className="card-header">
              <input
                className="form-input"
                style={{ maxWidth: 400, fontWeight: 600 }}
                value={wf.name}
                onChange={e => updateWorkflow(i, 'name', e.target.value)}
              />
              <button className="btn btn-sm btn-danger" onClick={() => removeWorkflow(i)}>Remove</button>
            </div>
            <textarea
              className="form-textarea"
              style={{ minHeight: 140 }}
              value={wf.description}
              onChange={e => updateWorkflow(i, 'description', e.target.value)}
              placeholder={placeholder || 'Describe this workflow in detail...'}
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-muted">Supports plain text or markdown</span>
              <span className="text-xs text-muted">{wf.description.length} chars</span>
            </div>
          </div>
        );
      })}

      <div className="flex items-center gap-3">
        <input
          className="form-input"
          style={{ maxWidth: 300 }}
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="New workflow name"
          onKeyDown={e => { if (e.key === 'Enter') addWorkflow(); }}
        />
        <button className="btn btn-primary" onClick={addWorkflow}>+ Add Workflow</button>
      </div>
    </div>
  );
}
