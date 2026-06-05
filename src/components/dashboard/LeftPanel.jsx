// LeftPanel.jsx
import { useRef, useEffect } from 'react';
import './LeftPanel.css';
import AgentCard from './AgentCard';
import { AGENT_KEYS, AGENT_DEFAULTS } from '../../lib/agentConfig';
import { useSprint } from '../../context/SprintContext';

export default function LeftPanel() {
  const { teamConfig, agentStatuses, crossTalkPair } = useSprint();
  const panelRef = useRef(null);
  const svgRef = useRef(null);

  // Draw an SVG line between two agent cards when cross-talking
  useEffect(() => {
    const svg = svgRef.current;
    const panel = panelRef.current;
    if (!svg || !panel) return;

    // Remove old line
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    if (!crossTalkPair) return;

    const fromCard = panel.querySelector(`#agent-card-${crossTalkPair.from}`);
    const toCard = panel.querySelector(`#agent-card-${crossTalkPair.to}`);
    if (!fromCard || !toCard) return;

    const panelRect = panel.getBoundingClientRect();
    const fromRect = fromCard.getBoundingClientRect();
    const toRect = toCard.getBoundingClientRect();

    const x1 = fromRect.right - panelRect.left - 4;
    const y1 = fromRect.top + fromRect.height / 2 - panelRect.top;
    const x2 = toRect.right - panelRect.left - 4;
    const y2 = toRect.top + toRect.height / 2 - panelRect.top;

    const fromDef = AGENT_DEFAULTS[crossTalkPair.from];
    const toDef = AGENT_DEFAULTS[crossTalkPair.to];

    // Curved path
    const cx = x1 + 30;
    const pathD = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;

    // Gradient def
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    grad.setAttribute('id', 'ctGrad');
    grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '0%'); grad.setAttribute('y2', '100%');
    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%'); stop1.setAttribute('stop-color', fromDef.color);
    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%'); stop2.setAttribute('stop-color', toDef.color);
    grad.appendChild(stop1); grad.appendChild(stop2);
    defs.appendChild(grad);
    svg.appendChild(defs);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathD);
    path.setAttribute('class', 'crosstalk-line');
    path.setAttribute('stroke', 'url(#ctGrad)');
    svg.appendChild(path);
  }, [crossTalkPair]);

  return (
    <div className="left-panel" ref={panelRef}>
      <div className="left-panel-header">Team</div>
      <div className="left-panel-agents">
        {AGENT_KEYS.map(key => {
          const cfg = teamConfig[key];
          const agentStatus = agentStatuses[key] || { status: 'idle', statusLine: '' };
          const isCrossTalking = crossTalkPair &&
            (crossTalkPair.from === key || crossTalkPair.to === key);
          return (
            <AgentCard
              key={key}
              agentKey={key}
              name={cfg?.name}
              status={agentStatus.status}
              statusLine={agentStatus.statusLine}
              isCrossTalking={isCrossTalking}
            />
          );
        })}
      </div>

      {/* SVG overlay for cross-talk lines */}
      <svg className="crosstalk-svg" ref={svgRef} aria-hidden="true" />
    </div>
  );
}
