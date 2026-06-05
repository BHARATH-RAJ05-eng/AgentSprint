// FeedList.jsx — Renders the sprint message feed
import { useEffect, useRef, useState } from 'react';
import './FeedList.css';
import { marked } from 'marked';
import { Copy, Check } from 'lucide-react';
import { AGENT_DEFAULTS, getInitials } from '../../lib/agentConfig';

// Configure marked
marked.setOptions({ breaks: true, gfm: true });

// ── Typing Indicator ──
function TypingIndicator({ agentKey, teamConfig }) {
  const def = AGENT_DEFAULTS[agentKey];
  const name = teamConfig?.[agentKey]?.name || def.defaultName;
  return (
    <div className="typing-indicator" id={`typing-${agentKey}`} style={{ '--agent-color': def.color }}>
      <div className="typing-avatar">{getInitials(name)}</div>
      <span className="typing-label">{name} is thinking</span>
      <div className="typing-dots">
        <span /><span /><span />
      </div>
    </div>
  );
}

// ── System / Lead message ──
function SystemMessage({ msg, teamConfig }) {
  const agentKey = msg.agentKey || 'lead';
  const def = AGENT_DEFAULTS[agentKey];
  const name = teamConfig?.[agentKey]?.name || def.defaultName;
  return (
    <div className="system-message" id={msg.id}>
      <div className="system-msg-icon">{getInitials(name)}</div>
      <div className="system-msg-content">
        <div className="system-msg-header">
          <span className="system-msg-name">{name}</span>
          <span className="system-msg-label">Team Lead</span>
        </div>
        <p className="system-msg-text">{msg.content}</p>
      </div>
    </div>
  );
}

// ── Agent Post (full output) ──
function AgentPostMessage({ msg, teamConfig }) {
  const def = AGENT_DEFAULTS[msg.agentKey];
  const name = teamConfig?.[msg.agentKey]?.name || def.defaultName;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderedHtml = marked.parse(msg.content || '');

  return (
    <div
      className="agent-post"
      id={msg.id}
      style={{
        '--agent-color': def.color,
        '--agent-dim': def.colorDim,
      }}
    >
      <div className="agent-post-header">
        <div className="agent-post-left">
          <div className="agent-post-avatar">{getInitials(name)}</div>
          <div className="agent-post-meta">
            <div className="agent-post-name">{name}</div>
            <div className="agent-post-role">{def.role}</div>
          </div>
          {msg.title && (
            <span className="agent-post-title">{msg.title}</span>
          )}
        </div>
        <div className="agent-post-right">
          <span className="agent-post-timestamp">
            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </span>
          <button
            className={`copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
            title="Copy to clipboard"
            id={`copy-${msg.id}`}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <div className="agent-post-body">
        <div
          className="markdown-content"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </div>
    </div>
  );
}

// ── Agent Reply (cross-talk thread) ──
function AgentReplyMessage({ msg, teamConfig }) {
  const def = AGENT_DEFAULTS[msg.agentKey];
  const name = teamConfig?.[msg.agentKey]?.name || def.defaultName;
  return (
    <div
      className="agent-reply"
      id={msg.id}
      style={{ '--agent-color': def.color }}
    >
      <div className="agent-reply-header">
        <div className="agent-reply-avatar">{getInitials(name)}</div>
        <span className="agent-reply-name">{name}</span>
        <span className="reply-thread-label">Thread Reply</span>
        <span className="agent-reply-timestamp">
          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
        </span>
      </div>
      <div className="agent-reply-text">{msg.content}</div>
    </div>
  );
}

// ── Feed List (main) ──
export default function FeedList({ messages, teamConfig }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="feed-list-container" id="sprint-feed">
      {messages.map(msg => {
        if (msg.type === 'typing') {
          return <TypingIndicator key={msg.id} agentKey={msg.agentKey} teamConfig={teamConfig} />;
        }
        if (msg.type === 'system') {
          return <SystemMessage key={msg.id} msg={msg} teamConfig={teamConfig} />;
        }
        if (msg.type === 'agent_post') {
          return <AgentPostMessage key={msg.id} msg={msg} teamConfig={teamConfig} />;
        }
        if (msg.type === 'agent_reply') {
          return <AgentReplyMessage key={msg.id} msg={msg} teamConfig={teamConfig} />;
        }
        return null;
      })}
      <div ref={bottomRef} />
    </div>
  );
}
