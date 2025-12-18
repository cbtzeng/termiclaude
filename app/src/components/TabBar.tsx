import type { TerminalTab, TerminalStatus } from '../types/terminal';
import './TabBar.css';

interface TabBarProps {
  tabs: TerminalTab[];
  onTabSelect: (id: string) => void;
  onTabClose: (id: string) => void;
  onNewTab: () => void;
}

function getStatusColor(status: TerminalStatus): string {
  switch (status) {
    case 'ready':
      return '#a6e3a1'; // green
    case 'running':
      return '#89b4fa'; // blue
    case 'waiting':
      return '#f9e2af'; // yellow
    case 'error':
      return '#f38ba8'; // red
    case 'idle':
    default:
      return '#6c7086'; // gray
  }
}

function getStatusLabel(status: TerminalStatus): string {
  switch (status) {
    case 'ready':
      return 'Ready';
    case 'running':
      return 'Running';
    case 'waiting':
      return 'Waiting';
    case 'error':
      return 'Error';
    case 'idle':
    default:
      return 'Idle';
  }
}

export function TabBar({ tabs, onTabSelect, onTabClose, onNewTab }: TabBarProps) {
  return (
    <div className="tab-bar">
      <div className="tab-bar-tabs">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`tab ${tab.isActive ? 'active' : ''}`}
            onClick={() => onTabSelect(tab.id)}
          >
            <span
              className="tab-status"
              style={{ backgroundColor: getStatusColor(tab.status) }}
              title={getStatusLabel(tab.status)}
            />
            <span className="tab-title">{tab.title}</span>
            <button
              className="tab-close"
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(tab.id);
              }}
              title="Close tab"
            >
              ×
            </button>
          </div>
        ))}
        <button className="tab-new" onClick={onNewTab} title="New tab">
          +
        </button>
      </div>
    </div>
  );
}
