export type TerminalStatus = 'ready' | 'running' | 'waiting' | 'error' | 'idle';

export interface TerminalTab {
  id: string;
  title: string;
  cwd: string;
  status: TerminalStatus;
  isActive: boolean;
}

export interface TerminalSession {
  id: string;
  cwd: string;
  status: TerminalStatus;
}
