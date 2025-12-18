import type { TerminalStatus } from '../types/terminal';
import './StatusBar.css';

interface StatusBarProps {
  status: TerminalStatus;
  cwd: string;
  sessionTime?: number;
}

function getStatusIcon(status: TerminalStatus): string {
  switch (status) {
    case 'ready':
      return '●';
    case 'running':
      return '◉';
    case 'waiting':
      return '◎';
    case 'error':
      return '✕';
    case 'idle':
    default:
      return '○';
  }
}

function getStatusText(status: TerminalStatus): string {
  switch (status) {
    case 'ready':
      return 'Ready';
    case 'running':
      return 'Running...';
    case 'waiting':
      return 'Waiting for input';
    case 'error':
      return 'Error';
    case 'idle':
    default:
      return 'Idle';
  }
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function StatusBar({ status, cwd, sessionTime = 0 }: StatusBarProps) {
  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <span className={`status-indicator status-${status}`}>
          {getStatusIcon(status)} {getStatusText(status)}
        </span>
      </div>
      <div className="status-bar-center">
        <span className="status-cwd" title={cwd}>
          📁 {cwd.split('/').slice(-2).join('/')}
        </span>
      </div>
      <div className="status-bar-right">
        <span className="status-time">⏱ {formatTime(sessionTime)}</span>
      </div>
    </div>
  );
}
