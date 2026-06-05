/**
 * sprintOrchestrator.js
 * The core async state machine that sequences all agent API calls.
 * Each step calls the appropriate agent, updates state, and emits feed messages.
 */

import { callClaude } from './anthropicClient';
import { AGENT_DEFAULTS } from './agentConfig';
import {
  buildLeadSystemPrompt,
  buildPMSystemPrompt,
  buildDesignerSystemPrompt,
  buildBackendSystemPrompt,
  buildFrontendSystemPrompt,
  buildBackendCrosstalkSystemPrompt,
  buildQASystemPrompt,
  buildRetroSystemPrompt,
} from './systemPrompts';

/**
 * Main orchestration function.
 * @param {Object} config - { featureRequest, teamConfig, callbacks }
 * callbacks: { onMessage, onAgentStatus, onPhaseChange, onContextUpdate, onComplete, onError }
 */
export async function runSprint({ featureRequest, teamConfig, callbacks }) {
  const { onMessage, onAgentStatus, onPhaseChange, onContextUpdate, onComplete, onError } = callbacks;

  // Shared context accumulates across the sprint
  const ctx = {
    feature_request: featureRequest,
    prd: null,
    design_spec: null,
    api_contract: null,
    frontend_plan: null,
    cross_talk: [],
    test_report: null,
    retro: null,
    opening_message: null,
  };

  const cfg = teamConfig; // shorthand

  // Helper: add a feed message
  const postMessage = (type, agentKey, content, options = {}) => {
    onMessage({
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,         // 'agent_post' | 'agent_reply' | 'system'
      agentKey,
      content,
      timestamp: new Date(),
      ...options,
    });
  };

  // Helper: set agent status on left panel card
  const setStatus = (agentKey, status, statusLine = '') => {
    onAgentStatus(agentKey, status, statusLine);
  };

  // Helper: set thinking (shows indicator in feed + card)
  const startThinking = (agentKey) => {
    setStatus(agentKey, 'thinking', 'Working on it…');
    onMessage({
      id: `typing-${agentKey}`,
      type: 'typing',
      agentKey,
      timestamp: new Date(),
    });
  };

  const stopThinking = (agentKey) => {
    // Remove typing indicator — handled by reducer via removeTyping
    callbacks.onRemoveTyping?.(agentKey);
  };

  try {
    // ── STEP 1: Discovery phase — Team Lead opens ──
    onPhaseChange('discovery');
    setStatus('lead', 'talking', 'Opening the sprint…');
    startThinking('lead');

    const openingMsg = await callClaude({
      systemPrompt: buildLeadSystemPrompt(cfg.lead.name),
      userPrompt: `We're kicking off a sprint for: "${featureRequest}". Write a short energetic opening message to the team (2-3 sentences). Mention the feature and introduce the plan.`,
      modelId: AGENT_DEFAULTS.lead.model,
      maxTokens: 200,
    });

    stopThinking('lead');
    ctx.opening_message = openingMsg;
    onContextUpdate(ctx);
    postMessage('system', 'lead', openingMsg);
    setStatus('lead', 'done', 'Sprint opened ✓');

    // ── STEP 2: PM writes PRD ──
    setStatus('lead', 'idle', 'Waiting…');
    setStatus('pm', 'thinking', 'Writing PRD…');
    startThinking('pm');

    const prd = await callClaude({
      systemPrompt: buildPMSystemPrompt(cfg.pm.name, cfg.pm.personality),
      userPrompt: `Feature request: "${featureRequest}"\n\nWrite the PRD now.`,
      modelId: AGENT_DEFAULTS.pm.model,
      maxTokens: 1500,
    });

    stopThinking('pm');
    ctx.prd = prd;
    onContextUpdate(ctx);
    postMessage('agent_post', 'pm', prd, { title: 'Product Requirements Document' });
    setStatus('pm', 'done', 'PRD shipped ✓');

    // Team Lead transition
    setStatus('lead', 'talking', 'Transitioning to design…');
    startThinking('lead');
    const trans1 = await callClaude({
      systemPrompt: buildLeadSystemPrompt(cfg.lead.name),
      userPrompt: `${cfg.pm.name} just delivered the PRD for "${featureRequest}". Write a one-sentence transition calling ${cfg.designer.name} (Designer) to produce the UI/UX spec.`,
      modelId: AGENT_DEFAULTS.lead.model,
      maxTokens: 100,
    });
    stopThinking('lead');
    postMessage('system', 'lead', trans1);
    setStatus('lead', 'idle', 'Waiting…');

    // ── STEP 3: Design phase — Designer writes spec ──
    onPhaseChange('design');
    setStatus('designer', 'thinking', 'Designing UX spec…');
    startThinking('designer');

    const designSpec = await callClaude({
      systemPrompt: buildDesignerSystemPrompt(cfg.designer.name, cfg.designer.personality),
      userPrompt: `Feature request: "${featureRequest}"\n\nPRD:\n${prd}\n\nWrite the UI/UX specification now.`,
      modelId: AGENT_DEFAULTS.designer.model,
      maxTokens: 1500,
    });

    stopThinking('designer');
    ctx.design_spec = designSpec;
    onContextUpdate(ctx);
    postMessage('agent_post', 'designer', designSpec, { title: 'UI/UX Specification' });
    setStatus('designer', 'done', 'Design spec done ✓');

    // Team Lead transition to Build
    onPhaseChange('build');
    setStatus('lead', 'talking', 'Moving to build…');
    startThinking('lead');
    const trans2 = await callClaude({
      systemPrompt: buildLeadSystemPrompt(cfg.lead.name),
      userPrompt: `${cfg.designer.name} delivered the design spec. Write a one-sentence transition calling ${cfg.backend.name} (Backend) to produce the API contract.`,
      modelId: AGENT_DEFAULTS.lead.model,
      maxTokens: 100,
    });
    stopThinking('lead');
    postMessage('system', 'lead', trans2);
    setStatus('lead', 'idle', 'Waiting…');

    // ── STEP 4: Backend writes initial API contract ──
    setStatus('backend', 'thinking', 'Designing API contract…');
    startThinking('backend');

    const apiContract = await callClaude({
      systemPrompt: buildBackendSystemPrompt(cfg.backend.name, cfg.backend.personality),
      userPrompt: `Feature request: "${featureRequest}"\n\nPRD:\n${prd}\n\nDesign Spec:\n${designSpec}\n\nWrite the backend technical spec and API contract now.`,
      modelId: AGENT_DEFAULTS.backend.model,
      maxTokens: 2000,
    });

    stopThinking('backend');
    ctx.api_contract = apiContract;
    onContextUpdate(ctx);
    postMessage('agent_post', 'backend', apiContract, { title: 'API Contract & Technical Spec' });
    setStatus('backend', 'done', 'API contract posted ✓');

    // ── STEP 5: Frontend reads API contract, may ask question (cross-talk) ──
    setStatus('frontend', 'thinking', 'Reading API contract…');
    startThinking('frontend');

    const frontendInitialOutput = await callClaude({
      systemPrompt: buildFrontendSystemPrompt(cfg.frontend.name, cfg.frontend.personality, cfg.backend.name),
      userPrompt: `Feature request: "${featureRequest}"\n\nAPI Contract from ${cfg.backend.name}:\n${apiContract}\n\nDesign Spec:\n${designSpec}\n\nWrite your frontend plan. If you have a question for the backend dev, ask it first.`,
      modelId: AGENT_DEFAULTS.frontend.model,
      maxTokens: 1800,
    });

    stopThinking('frontend');

    // Extract @mention question if exists
    const mentionMatch = frontendInitialOutput.match(new RegExp(`@${cfg.backend.name}:[^\n]+`));
    const frontendQuestion = mentionMatch ? mentionMatch[0] : null;

    if (frontendQuestion) {
      // Post the cross-talk question
      ctx.cross_talk.push({ from: cfg.frontend.name, message: frontendQuestion });
      onContextUpdate(ctx);
      setStatus('frontend', 'talking', `Asking @${cfg.backend.name}…`);
      setStatus('backend', 'thinking', 'Responding to frontend…');
      postMessage('agent_post', 'frontend', frontendInitialOutput, {
        title: 'Frontend Plan (with question)',
      });

      // Cross-talk highlight
      callbacks.onCrossTalk?.(true, 'frontend', 'backend');

      // ── STEP 6: Backend responds to frontend ──
      startThinking('backend');
      const backendReply = await callClaude({
        systemPrompt: buildBackendCrosstalkSystemPrompt(cfg.backend.name, cfg.frontend.name),
        userPrompt: `The frontend engineer ${cfg.frontend.name} asked: "${frontendQuestion}"\n\nPlease answer directly and confirm the API contract.`,
        modelId: AGENT_DEFAULTS.backend.model,
        maxTokens: 300,
      });
      stopThinking('backend');

      ctx.cross_talk.push({ from: cfg.backend.name, message: backendReply });
      onContextUpdate(ctx);
      postMessage('agent_reply', 'backend', backendReply, {
        replyTo: 'frontend',
        title: 'Reply to Frontend',
      });
      setStatus('backend', 'done', 'Sync done ✓');
      setStatus('frontend', 'talking', 'Got clarification ✓');
      callbacks.onCrossTalk?.(false, 'frontend', 'backend');

      // Team Lead acknowledges
      startThinking('lead');
      const syncAck = await callClaude({
        systemPrompt: buildLeadSystemPrompt(cfg.lead.name),
        userPrompt: `${cfg.backend.name} (Backend) and ${cfg.frontend.name} (Frontend) just synced on the API contract. Write a short acknowledgment (1 sentence) that they are aligned and you're moving to QA.`,
        modelId: AGENT_DEFAULTS.lead.model,
        maxTokens: 80,
      });
      stopThinking('lead');
      postMessage('system', 'lead', syncAck);
    } else {
      postMessage('agent_post', 'frontend', frontendInitialOutput, { title: 'Frontend Plan' });
    }

    ctx.frontend_plan = frontendInitialOutput;
    onContextUpdate(ctx);
    setStatus('frontend', 'done', 'Frontend plan done ✓');
    setStatus('lead', 'idle', 'Waiting…');

    // ── STEP 7: Review phase ──
    onPhaseChange('review');
    setStatus('lead', 'talking', 'Kicking off review…');
    startThinking('lead');
    const trans3 = await callClaude({
      systemPrompt: buildLeadSystemPrompt(cfg.lead.name),
      userPrompt: `${cfg.frontend.name} and ${cfg.backend.name} are aligned. Write a one-sentence transition calling ${cfg.qa.name} (QA) to run testing.`,
      modelId: AGENT_DEFAULTS.lead.model,
      maxTokens: 80,
    });
    stopThinking('lead');
    postMessage('system', 'lead', trans3);
    setStatus('lead', 'idle', 'Waiting…');

    // ── STEP 8: QA phase ──
    onPhaseChange('qa');
    setStatus('qa', 'thinking', 'Running QA checks…');
    startThinking('qa');

    const testReport = await callClaude({
      systemPrompt: buildQASystemPrompt(cfg.qa.name, cfg.qa.personality),
      userPrompt: `Feature request: "${featureRequest}"\n\nPRD:\n${prd}\n\nDesign Spec:\n${designSpec}\n\nAPI Contract:\n${apiContract}\n\nFrontend Plan:\n${frontendInitialOutput}\n\nWrite the full QA report now.`,
      modelId: AGENT_DEFAULTS.qa.model,
      maxTokens: 2000,
    });

    stopThinking('qa');
    ctx.test_report = testReport;
    onContextUpdate(ctx);
    postMessage('agent_post', 'qa', testReport, { title: 'QA Test Report' });
    setStatus('qa', 'done', 'QA report filed ✓');

    // ── STEP 9: Done — Retrospective ──
    onPhaseChange('done');
    setStatus('lead', 'talking', 'Writing retrospective…');
    startThinking('lead');

    const retro = await callClaude({
      systemPrompt: buildRetroSystemPrompt(cfg.lead.name, featureRequest),
      userPrompt: `Write the sprint retrospective now.`,
      modelId: AGENT_DEFAULTS.lead.model,
      maxTokens: 300,
    });

    stopThinking('lead');
    ctx.retro = retro;
    onContextUpdate(ctx);
    postMessage('agent_post', 'lead', retro, { title: 'Sprint Retrospective' });
    setStatus('lead', 'done', 'Sprint complete ✓');

    // Final: all agents done
    ['pm', 'designer', 'backend', 'frontend', 'qa'].forEach(key => {
      setStatus(key, 'done', 'Sprint complete ✓');
    });

    onComplete(ctx);
  } catch (err) {
    console.error('Sprint orchestration error:', err);
    onError(err.message || 'Unknown error during sprint');
  }
}
