/**
 * agentConfig.js
 * Ground truth for all agent definitions, colors, model assignments, and defaults.
 */

export const MODELS = {
  SONNET: 'claude-sonnet-4-6',
  HAIKU: 'claude-haiku-4-5-20251001',
};

export const AGENT_KEYS = ['lead', 'pm', 'designer', 'backend', 'frontend', 'qa'];

export const AGENT_DEFAULTS = {
  lead: {
    key: 'lead',
    defaultName: 'Alex',
    role: 'Engineering Manager',
    roleShort: 'Team Lead',
    color: '#7c3aed',
    colorGlow: 'rgba(124,58,237,0.3)',
    colorDim: 'rgba(124,58,237,0.12)',
    model: MODELS.SONNET,
    initials: (name) => name.slice(0, 2).toUpperCase(),
  },
  pm: {
    key: 'pm',
    defaultName: 'Jordan',
    role: 'Senior Product Manager',
    roleShort: 'PM',
    color: '#14b8a6',
    colorGlow: 'rgba(20,184,166,0.3)',
    colorDim: 'rgba(20,184,166,0.12)',
    model: MODELS.HAIKU,
    initials: (name) => name.slice(0, 2).toUpperCase(),
  },
  designer: {
    key: 'designer',
    defaultName: 'Sam',
    role: 'Senior UX Designer',
    roleShort: 'Designer',
    color: '#ec4899',
    colorGlow: 'rgba(236,72,153,0.3)',
    colorDim: 'rgba(236,72,153,0.12)',
    model: MODELS.HAIKU,
    initials: (name) => name.slice(0, 2).toUpperCase(),
  },
  backend: {
    key: 'backend',
    defaultName: 'Morgan',
    role: 'Senior Backend Engineer',
    roleShort: 'Backend Dev',
    color: '#f59e0b',
    colorGlow: 'rgba(245,158,11,0.3)',
    colorDim: 'rgba(245,158,11,0.12)',
    model: MODELS.SONNET,
    initials: (name) => name.slice(0, 2).toUpperCase(),
  },
  frontend: {
    key: 'frontend',
    defaultName: 'Riley',
    role: 'Senior Frontend Engineer',
    roleShort: 'Frontend Dev',
    color: '#3b82f6',
    colorGlow: 'rgba(59,130,246,0.3)',
    colorDim: 'rgba(59,130,246,0.12)',
    model: MODELS.HAIKU,
    initials: (name) => name.slice(0, 2).toUpperCase(),
  },
  qa: {
    key: 'qa',
    defaultName: 'Casey',
    role: 'Senior QA Engineer',
    roleShort: 'QA',
    color: '#22c55e',
    colorGlow: 'rgba(34,197,94,0.3)',
    colorDim: 'rgba(34,197,94,0.12)',
    model: MODELS.HAIKU,
    initials: (name) => name.slice(0, 2).toUpperCase(),
  },
};

export const PERSONALITIES = [
  { value: 'Collaborative', label: '🤝 Collaborative' },
  { value: 'Direct & blunt', label: '⚡ Direct & Blunt' },
  { value: 'Detail-obsessed', label: '🔍 Detail-Obsessed' },
  { value: 'Creative', label: '✨ Creative' },
];

export const TEAM_SIZES = [
  { value: 'full', label: 'Full Team', description: 'All 6 agents', agents: AGENT_KEYS },
  { value: 'lean', label: 'Lean Team', description: 'PM + Backend + QA', agents: ['lead', 'pm', 'backend', 'qa'] },
  { value: 'custom', label: 'Custom', description: 'Pick your agents', agents: [] },
];

export const PHASES = [
  { id: 'discovery', label: 'Discovery' },
  { id: 'design', label: 'Design' },
  { id: 'build', label: 'Build' },
  { id: 'review', label: 'Review' },
  { id: 'qa', label: 'QA' },
  { id: 'done', label: 'Done' },
];

export function getInitials(name = '') {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}
