// RightPanel.jsx — Sprint feed area
import './RightPanel.css';
import FeedList from './FeedList';
import SprintBanner from './SprintBanner';
import { useSprint } from '../../context/SprintContext';

export default function RightPanel() {
  const { messages, teamConfig, sprintComplete, isRunning } = useSprint();

  const realMessages = messages.filter(m => m.type !== 'typing');
  const messageCount = realMessages.length;

  return (
    <div className="right-panel">
      <div className="right-panel-header">
        <div className="right-panel-title">Sprint Feed</div>
        {isRunning && <div className="feed-running-dot" title="Sprint running" />}
        {messageCount > 0 && (
          <span className="feed-message-count">{messageCount} messages</span>
        )}
      </div>

      <FeedList messages={messages} teamConfig={teamConfig} />

      {sprintComplete && <SprintBanner />}
    </div>
  );
}
