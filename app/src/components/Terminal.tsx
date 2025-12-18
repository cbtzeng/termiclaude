import { useEffect, useRef, useCallback } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebglAddon } from '@xterm/addon-webgl';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import type { UnlistenFn } from '@tauri-apps/api/event';
import '@xterm/xterm/css/xterm.css';

interface TerminalProps {
  sessionId: string;
  isActive: boolean;
  onStatusChange?: (status: string) => void;
  onTitleChange?: (title: string) => void;
}

export function Terminal({ sessionId, isActive, onStatusChange, onTitleChange }: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  const handleResize = useCallback(() => {
    if (fitAddonRef.current && xtermRef.current) {
      fitAddonRef.current.fit();
      const { rows, cols } = xtermRef.current;
      invoke('resize_terminal', { sessionId, rows, cols }).catch(console.error);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const term = new XTerm({
      theme: {
        background: '#1e1e2e',
        foreground: '#cdd6f4',
        cursor: '#f5e0dc',
        cursorAccent: '#1e1e2e',
        selectionBackground: '#585b70',
        black: '#45475a',
        red: '#f38ba8',
        green: '#a6e3a1',
        yellow: '#f9e2af',
        blue: '#89b4fa',
        magenta: '#f5c2e7',
        cyan: '#94e2d5',
        white: '#bac2de',
        brightBlack: '#585b70',
        brightRed: '#f38ba8',
        brightGreen: '#a6e3a1',
        brightYellow: '#f9e2af',
        brightBlue: '#89b4fa',
        brightMagenta: '#f5c2e7',
        brightCyan: '#94e2d5',
        brightWhite: '#a6adc8',
      },
      fontFamily: '"MesloLGS NF", "JetBrains Mono", "Fira Code", monospace',
      fontSize: 14,
      lineHeight: 1.2,
      cursorBlink: true,
      cursorStyle: 'bar',
      allowProposedApi: true,
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    term.loadAddon(fitAddon);
    term.loadAddon(webLinksAddon);

    term.open(terminalRef.current);

    // Try to load WebGL addon for better performance
    try {
      const webglAddon = new WebglAddon();
      term.loadAddon(webglAddon);
    } catch (e) {
      console.warn('WebGL addon failed to load:', e);
    }

    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Send initial size
    const { rows, cols } = term;
    invoke('resize_terminal', { sessionId, rows, cols }).catch(console.error);

    // Handle input
    term.onData((data) => {
      invoke('write_terminal', { sessionId, data }).catch(console.error);
    });

    // Handle title changes
    term.onTitleChange((title) => {
      onTitleChange?.(title);
    });

    // Listen for output from PTY
    let unlistenOutput: UnlistenFn | null = null;
    let unlistenExit: UnlistenFn | null = null;

    const setupListeners = async () => {
      unlistenOutput = await listen<string>(`pty-output-${sessionId}`, (event) => {
        term.write(event.payload);

        // Detect Claude-specific patterns
        const output = event.payload;
        if (output.includes('Yes/No') || output.includes('[Y/n]') || output.includes('[y/N]')) {
          onStatusChange?.('waiting');
        } else if (output.includes('Running') || output.includes('Executing')) {
          onStatusChange?.('running');
        }
      });

      unlistenExit = await listen(`pty-exit-${sessionId}`, () => {
        term.write('\r\n\x1b[90m[Session ended]\x1b[0m\r\n');
        onStatusChange?.('idle');
      });
    };

    setupListeners();

    // Handle window resize
    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(terminalRef.current);

    return () => {
      resizeObserver.disconnect();
      unlistenOutput?.();
      unlistenExit?.();
      term.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [sessionId, onStatusChange, onTitleChange, handleResize]);

  // Focus terminal when active
  useEffect(() => {
    if (isActive && xtermRef.current) {
      xtermRef.current.focus();
      handleResize();
    }
  }, [isActive, handleResize]);

  return (
    <div
      ref={terminalRef}
      style={{
        width: '100%',
        height: '100%',
        display: isActive ? 'block' : 'none',
      }}
    />
  );
}
