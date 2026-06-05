// SetupScreen.jsx
import './SetupScreen.css';
import { Zap } from 'lucide-react';
import { useSprint } from '../../context/SprintContext';
import AgentConfigCard from './AgentConfigCard';
import { AGENT_KEYS, TEAM_SIZES } from '../../lib/agentConfig';
import { runSprint } from '../../lib/sprintOrchestrator';

export default function SetupScreen() {
  const {
    featureRequest, setFeature,
    teamConfig, setTeamConfig,
    teamSize, setTeamSize,
    startSprint, addMessage, removeTyping,
    setAgentStatus, setPhase, updateContext,
    setCrossTalk, completeSprint, setError,
  } = useSprint();

  const isValid = featureRequest.trim().length > 10;

  const activeAgents = teamSize === 'full'
    ? AGENT_KEYS
    : teamSize === 'lean'
    ? ['lead', 'pm', 'backend', 'qa']
    : AGENT_KEYS;

  const handleStart = () => {
    if (!isValid) return;
    startSprint();

    // Build effective team config (only active agents)
    const effectiveTeamConfig = {};
    AGENT_KEYS.forEach(key => {
      effectiveTeamConfig[key] = {
        ...teamConfig[key],
        name: teamConfig[key].name.trim() || key.charAt(0).toUpperCase() + key.slice(1),
      };
    });

    requestAnimationFrame(() => {
      runSprint({
        featureRequest: featureRequest.trim(),
        teamConfig: effectiveTeamConfig,
        callbacks: {
          onMessage: (msg) => addMessage(msg),
          onRemoveTyping: (agentKey) => removeTyping(agentKey),
          onAgentStatus: (key, status, line) => setAgentStatus(key, status, line),
          onPhaseChange: (phase) => setPhase(phase),
          onContextUpdate: (ctx) => updateContext(ctx),
          onCrossTalk: (active, from, to) => setCrossTalk(active, from, to),
          onComplete: () => completeSprint(),
          onError: (msg) => setError(msg),
        },
      });
    });
  };

  return (
    <div className="setup-screen">
      <div className="setup-content">
        {/* Header */}
        <div className="setup-header">
          <div className="setup-logo">
            <div className="setup-logo-icon">⚡</div>
            <span className="setup-logo-text">AgentSprint</span>
          </div>
          <p className="setup-subtitle">AI-powered product team simulator</p>
        </div>

        {/* Feature Request */}
        <div className="feature-input-card">
          <div className="setup-section-label">What are we building?</div>
          <textarea
            id="feature-request-input"
            className="feature-textarea"
            placeholder="Describe the feature or product you want to build… e.g. 'A real-time collaborative whiteboard with cursor presence, sticky notes, and voice chat'"
            value={featureRequest}
            onChange={(e) => setFeature(e.target.value)}
            rows={4}
          />
        </div>

        {/* Team Size Toggle */}
        <div className="team-size-card">
          <div className="setup-section-label">Team Configuration</div>
          <div className="team-size-toggle">
            {TEAM_SIZES.map(ts => (
              <button
                key={ts.value}
                className={`team-size-btn ${teamSize === ts.value ? 'active' : ''}`}
                onClick={() => setTeamSize(ts.value)}
                id={`team-size-${ts.value}`}
              >
                {ts.label}
                <br />
                <span className="team-size-desc">{ts.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Agent Configuration Grid */}
        <div className="team-config-card">
          <div className="setup-section-label">Customize your agents</div>
          <div className="agent-config-grid">
            {AGENT_KEYS.map(key => (
              <AgentConfigCard
                key={key}
                agentKey={key}
                config={teamConfig[key]}
                onChange={(val) => setTeamConfig(key, val)}
                disabled={!activeAgents.includes(key)}
              />
            ))}
          </div>
        </div>

        {/* Start Button */}
        <button
          id="start-sprint-btn"
          className="start-sprint-btn"
          onClick={handleStart}
          disabled={!isValid}
        >
          <Zap size={20} />
          {isValid ? 'Start Sprint' : 'Describe a feature to begin…'}
        </button>
      </div>
    </div>
  );
}
