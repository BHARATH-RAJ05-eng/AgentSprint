// Dashboard.jsx — Main sprint view container
import './Dashboard.css';
import { ArrowLeft } from 'lucide-react';
import ProgressBar from './ProgressBar';
import LeftPanel from './LeftPanel';
import RightPanel from './RightPanel';
import { useSprint } from '../../context/SprintContext';

export default function Dashboard() {
  const { featureRequest, activePhase, sprintError, isRunning, backToSetup } = useSprint();

  return (
    <div className="dashboard">
      {/* Top bar */}
      <div className="dashboard-top">
        <div className="dash-topbar">
          <div className="dash-topbar-brand">
            <span>⚡</span> AgentSprint
          </div>
          <div className="dash-feature-pill">
            <strong>Sprint:</strong> {featureRequest}
          </div>
          <button
            className="dash-back-btn"
            onClick={backToSetup}
            disabled={isRunning}
            title={isRunning ? 'Please wait for sprint to finish' : 'Back to setup'}
            id="back-to-setup-btn"
          >
            <ArrowLeft size={14} />
            {isRunning ? 'Running…' : 'New Sprint'}
          </button>
        </div>

        {/* Phase progress bar */}
        <ProgressBar activePhase={activePhase} />
      </div>

      {/* Error banner */}
      {sprintError && (
        <div className="sprint-error-banner">
          <strong>⚠️ Sprint Error</strong>
          {sprintError}
        </div>
      )}

      {/* Main 2-column layout */}
      <div className="dashboard-body">
        <div className="dashboard-left">
          <LeftPanel />
        </div>
        <div className="dashboard-right">
          <RightPanel />
        </div>
      </div>
    </div>
  );
}
