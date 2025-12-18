import type { TerminalTab, TerminalStatus } from '../types/terminal';
import './Sidebar.css';

interface SidebarProps {
  tabs: TerminalTab[];
  isCollapsed: boolean;
  onToggle: () => void;
  onTabSelect: (id: string) => void;
}

function countByStatus(tabs: TerminalTab[], status: TerminalStatus): number {
  return tabs.filter((t) => t.status === status).length;
}

export function Sidebar({ tabs, isCollapsed, onToggle, onTabSelect }: SidebarProps) {
  const readyCount = countByStatus(tabs, 'ready');
  const runningCount = countByStatus(tabs, 'running');
  const waitingCount = countByStatus(tabs, 'waiting');

  if (isCollapsed) {
    return (
      <div className="sidebar collapsed">
        <button className="sidebar-toggle" onClick={onToggle} title="Expand sidebar">
          →
        </button>
      </div>
    );
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-title">TermiClaude</span>
        <button className="sidebar-toggle" onClick={onToggle} title="Collapse sidebar">
          ←
        </button>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Sessions</div>
        <div className="sidebar-sessions">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={`sidebar-session ${tab.isActive ? 'active' : ''}`}
              onClick={() => onTabSelect(tab.id)}
            >
              <span className={`session-status status-${tab.status}`}>●</span>
              <span className="session-title">{tab.title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Overview</div>
        <div className="sidebar-stats">
          <div className="stat">
            <span className="stat-dot ready">●</span>
            <span className="stat-label">Ready</span>
            <span className="stat-count">{readyCount}</span>
          </div>
          <div className="stat">
            <span className="stat-dot running">●</span>
            <span className="stat-label">Running</span>
            <span className="stat-count">{runningCount}</span>
          </div>
          <div className="stat">
            <span className="stat-dot waiting">●</span>
            <span className="stat-label">Waiting</span>
            <span className="stat-count">{waitingCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
