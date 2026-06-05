// AgentCard.jsx
import './AgentCard.css';
import { AGENT_DEFAULTS, getInitials } from '../../lib/agentConfig';

const STATUS_LABELS = {
  idle: 'Idle',
  thinking: 'Thinking…',
  talking: 'Talking',
  done: 'Done',
  blocked: 'Blocked',
};

export default function AgentCard({ agentKey, name, status, statusLine, isCrossTalking }) {
  const def = AGENT_DEFAULTS[agentKey];
  const initials = getInitials(name || def.defaultName);
  const isThinking = status === 'thinking';
  const isTalking = status === 'talking';

  return (
    <div
      id={`agent-card-${agentKey}`}
      className={`agent-card ${status} ${isCrossTalking ? 'crosstalk-active' : ''}`}
      style={{
        '--agent-color': def.color,
        '--agent-glow': def.colorGlow,
        '--agent-color-glow': def.colorGlow,
      }}
    >
      <div className="agent-card-inner">
        <div className="agent-avatar-wrap">
          <div className="agent-avatar">{initials}</div>
        </div>
        <div className="agent-meta">
          <div className="agent-name-row">
            <span className="agent-name">{name || def.defaultName}</span>
            <span className={`status-badge status-${status}`}>
              {STATUS_LABELS[status] || 'Idle'}
            </span>
          </div>
          <div className="agent-role">{def.roleShort}</div>
          <div className="agent-status-line">
            {(isThinking || isTalking) && (
              <span className="agent-thinking-dots">
                <span /><span /><span />
              </span>
            )}
            {statusLine || def.role}
          </div>
        </div>
      </div>
      <div className="connection-dot" />
    </div>
  );
}
