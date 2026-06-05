// AgentConfigCard.jsx
import './AgentConfigCard.css';
import { AGENT_DEFAULTS, PERSONALITIES, MODELS, getInitials } from '../../lib/agentConfig';

export default function AgentConfigCard({ agentKey, config, onChange, disabled }) {
  const def = AGENT_DEFAULTS[agentKey];
  const isHaiku = def.model === MODELS.HAIKU;

  return (
    <div
      className={`agent-config-card ${disabled ? 'disabled' : ''}`}
      style={{
        '--agent-color': def.color,
        '--agent-glow': def.colorGlow,
        '--agent-dim': def.colorDim,
      }}
    >
      <div className="agent-config-header">
        <div className="agent-config-avatar">
          {getInitials(config.name || def.defaultName)}
        </div>
        <div className="agent-config-meta">
          <div className="agent-config-role">{def.roleShort}</div>
          <input
            className="agent-config-name-input"
            value={config.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder={def.defaultName}
            maxLength={24}
            id={`agent-name-${agentKey}`}
          />
        </div>
      </div>

      <select
        className="personality-select"
        value={config.personality}
        onChange={(e) => onChange({ personality: e.target.value })}
        id={`agent-personality-${agentKey}`}
      >
        {PERSONALITIES.map(p => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>

      <div className="model-badge">
        ⚡ {isHaiku ? 'Haiku 4.5' : 'Sonnet 4.6'}
      </div>
    </div>
  );
}
