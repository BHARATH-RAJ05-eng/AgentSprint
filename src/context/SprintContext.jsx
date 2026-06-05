/**
 * SprintContext.jsx
 * Global state via useReducer + Context.
 * Manages: view, sprint messages, agent statuses, phases, sprint context object.
 */

import { createContext, useContext, useReducer, useCallback } from 'react';
import { AGENT_KEYS, AGENT_DEFAULTS } from '../lib/agentConfig';

// ── Initial State ──
const defaultAgentConfig = (key) => ({
  name: AGENT_DEFAULTS[key].defaultName,
  personality: 'Collaborative',
});

const INITIAL_STATE = {
  view: 'setup',           // 'setup' | 'sprint'
  featureRequest: '',
  teamConfig: Object.fromEntries(AGENT_KEYS.map(k => [k, defaultAgentConfig(k)])),
  teamSize: 'full',
  customAgents: [...AGENT_KEYS],

  // Sprint state
  messages: [],             // feed messages
  agentStatuses: Object.fromEntries(AGENT_KEYS.map(k => [k, { status: 'idle', statusLine: '' }])),
  activePhase: 'discovery',
  sprintContext: {},
  crossTalkPair: null,      // { from, to } or null
  sprintComplete: false,
  sprintError: null,
  isRunning: false,
};

// ── Reducer ──
function sprintReducer(state, action) {
  switch (action.type) {
    case 'SET_FEATURE':
      return { ...state, featureRequest: action.payload };

    case 'SET_TEAM_CONFIG':
      return {
        ...state,
        teamConfig: {
          ...state.teamConfig,
          [action.agentKey]: { ...state.teamConfig[action.agentKey], ...action.payload },
        },
      };

    case 'SET_TEAM_SIZE':
      return { ...state, teamSize: action.payload };

    case 'SET_CUSTOM_AGENTS':
      return { ...state, customAgents: action.payload };

    case 'START_SPRINT':
      return {
        ...state,
        view: 'sprint',
        isRunning: true,
        messages: [],
        sprintComplete: false,
        sprintError: null,
        agentStatuses: Object.fromEntries(AGENT_KEYS.map(k => [k, { status: 'idle', statusLine: '' }])),
        activePhase: 'discovery',
        crossTalkPair: null,
        sprintContext: {},
      };

    case 'ADD_MESSAGE':
      // Remove typing indicator for same agent if present
      let msgs = state.messages.filter(m => !(m.type === 'typing' && m.agentKey === action.payload.agentKey));
      return { ...state, messages: [...msgs, action.payload] };

    case 'REMOVE_TYPING':
      return {
        ...state,
        messages: state.messages.filter(m => !(m.type === 'typing' && m.agentKey === action.agentKey)),
      };

    case 'SET_AGENT_STATUS':
      return {
        ...state,
        agentStatuses: {
          ...state.agentStatuses,
          [action.agentKey]: { status: action.status, statusLine: action.statusLine },
        },
      };

    case 'SET_PHASE':
      return { ...state, activePhase: action.payload };

    case 'UPDATE_CONTEXT':
      return { ...state, sprintContext: action.payload };

    case 'SET_CROSSTALK':
      return { ...state, crossTalkPair: action.payload };

    case 'SPRINT_COMPLETE':
      return { ...state, sprintComplete: true, isRunning: false, activePhase: 'done' };

    case 'SPRINT_ERROR':
      return { ...state, sprintError: action.payload, isRunning: false };

    case 'BACK_TO_SETUP':
      return { ...INITIAL_STATE };

    default:
      return state;
  }
}

// ── Context ──
const SprintContext = createContext(null);

export function SprintProvider({ children }) {
  const [state, dispatch] = useReducer(sprintReducer, INITIAL_STATE);

  const setFeature = useCallback((val) => dispatch({ type: 'SET_FEATURE', payload: val }), []);
  const setTeamConfig = useCallback((key, val) => dispatch({ type: 'SET_TEAM_CONFIG', agentKey: key, payload: val }), []);
  const setTeamSize = useCallback((val) => dispatch({ type: 'SET_TEAM_SIZE', payload: val }), []);
  const startSprint = useCallback(() => dispatch({ type: 'START_SPRINT' }), []);
  const addMessage = useCallback((msg) => dispatch({ type: 'ADD_MESSAGE', payload: msg }), []);
  const removeTyping = useCallback((agentKey) => dispatch({ type: 'REMOVE_TYPING', agentKey }), []);
  const setAgentStatus = useCallback((agentKey, status, statusLine) =>
    dispatch({ type: 'SET_AGENT_STATUS', agentKey, status, statusLine }), []);
  const setPhase = useCallback((phase) => dispatch({ type: 'SET_PHASE', payload: phase }), []);
  const updateContext = useCallback((ctx) => dispatch({ type: 'UPDATE_CONTEXT', payload: ctx }), []);
  const setCrossTalk = useCallback((active, from, to) =>
    dispatch({ type: 'SET_CROSSTALK', payload: active ? { from, to } : null }), []);
  const completeSprint = useCallback(() => dispatch({ type: 'SPRINT_COMPLETE' }), []);
  const setError = useCallback((msg) => dispatch({ type: 'SPRINT_ERROR', payload: msg }), []);
  const backToSetup = useCallback(() => dispatch({ type: 'BACK_TO_SETUP' }), []);

  return (
    <SprintContext.Provider value={{
      ...state,
      setFeature,
      setTeamConfig,
      setTeamSize,
      startSprint,
      addMessage,
      removeTyping,
      setAgentStatus,
      setPhase,
      updateContext,
      setCrossTalk,
      completeSprint,
      setError,
      backToSetup,
    }}>
      {children}
    </SprintContext.Provider>
  );
}

export function useSprint() {
  const ctx = useContext(SprintContext);
  if (!ctx) throw new Error('useSprint must be used within SprintProvider');
  return ctx;
}
