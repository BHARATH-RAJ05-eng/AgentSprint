// SprintBanner.jsx — Sprint Complete banner + summary card + export
import './SprintBanner.css';
import { Download } from 'lucide-react';
import { AGENT_DEFAULTS } from '../../lib/agentConfig';
import { buildMarkdownExport, downloadMarkdown } from '../../lib/exportUtils';
import { useSprint } from '../../context/SprintContext';

export default function SprintBanner() {
  const { featureRequest, teamConfig, sprintContext } = useSprint();

  const handleExport = () => {
    const md = buildMarkdownExport(sprintContext, teamConfig);
    downloadMarkdown(md, featureRequest);
  };

  const deliverables = [
    sprintContext.prd && '📋 PRD',
    sprintContext.design_spec && '🎨 UI/UX Spec',
    sprintContext.api_contract && '⚙️ API Contract',
    sprintContext.frontend_plan && '🖥️ Frontend Plan',
    sprintContext.test_report && '🧪 QA Report',
    sprintContext.retro && '🎯 Retrospective',
  ].filter(Boolean);

  return (
    <>
      <div className="sprint-complete-banner" id="sprint-complete-banner">
        <div className="sprint-banner-left">
          <span className="sprint-banner-icon">🎉</span>
          <div>
            <div className="sprint-banner-title">Sprint Complete!</div>
            <div className="sprint-banner-sub">
              {deliverables.length} deliverables shipped
            </div>
          </div>
        </div>
        <button className="export-btn" onClick={handleExport} id="export-sprint-btn">
          <Download size={15} />
          Export Sprint
        </button>
      </div>

      {/* Summary Card */}
      <div className="sprint-summary-card" id="sprint-summary-card">
        <div className="sprint-summary-title">
          📊 Sprint Summary
        </div>
        <div className="sprint-summary-body">
          <div className="summary-field" style={{ gridColumn: '1 / -1' }}>
            <div className="summary-field-label">Feature</div>
            <div className="summary-field-value">{featureRequest}</div>
          </div>

          <div className="summary-field">
            <div className="summary-field-label">Team</div>
            <div className="summary-team-chips">
              {Object.entries(teamConfig).map(([key, cfg]) => (
                <span
                  key={key}
                  className="team-chip"
                  style={{ background: AGENT_DEFAULTS[key].color }}
                >
                  {cfg.name || AGENT_DEFAULTS[key].defaultName}
                </span>
              ))}
            </div>
          </div>

          <div className="summary-field">
            <div className="summary-field-label">Deliverables</div>
            <div className="summary-field-value">
              {deliverables.map((d, i) => (
                <div key={i} style={{ fontSize: '12px', marginBottom: '2px' }}>{d}</div>
              ))}
            </div>
          </div>
        </div>

        <p className="copy-image-hint">
          💡 Tip: Use your browser's "Save as image" / screenshot to capture this card
        </p>
      </div>
    </>
  );
}
