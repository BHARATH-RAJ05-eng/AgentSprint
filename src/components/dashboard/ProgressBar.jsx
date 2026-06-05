// ProgressBar.jsx
import './ProgressBar.css';
import { Check } from 'lucide-react';
import { PHASES } from '../../lib/agentConfig';

const PHASE_ORDER = PHASES.map(p => p.id);

export default function ProgressBar({ activePhase }) {
  const activeIdx = PHASE_ORDER.indexOf(activePhase);

  return (
    <div className="progress-bar-container">
      <div className="progress-bar-track">
        {PHASES.map((phase, idx) => {
          const isCompleted = idx < activeIdx;
          const isActive = idx === activeIdx;
          const state = isCompleted ? 'completed' : isActive ? 'active' : 'idle';

          return (
            <div key={phase.id} className={`phase-step ${state}`} id={`phase-${phase.id}`}>
              <div className="phase-dot-wrap">
                <div className={`phase-dot ${state}`}>
                  {isCompleted ? <Check size={13} strokeWidth={3} /> : idx + 1}
                </div>
              </div>
              <span className="phase-label">{phase.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
