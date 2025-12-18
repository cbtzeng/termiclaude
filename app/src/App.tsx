import { useState, useCallback, useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { TabBar } from './components/TabBar';
import { Terminal } from './components/Terminal';
import { StatusBar } from './components/StatusBar';
import { QuickActions } from './components/QuickActions';
import { Sidebar } from './components/Sidebar';
import type { TerminalTab, TerminalStatus } from './types/terminal';
import './App.css';

function App() {
  const [tabs, setTabs] = useState<TerminalTab[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const activeTab = tabs.find((t) => t.isActive);
  const sessionStartRef = useRef<Record<string, number>>({});

  // Create a new terminal tab
  const createTab = useCallback(async () => {
    try {
      const homeDir = await invoke<string>('get_home_dir');
      const sessionId = await invoke<string>('create_terminal', { cwd: homeDir });

      const newTab: TerminalTab = {
        id: sessionId,
        title: 'Terminal',
        cwd: homeDir,
        status: 'ready',
        isActive: true,
      };

      sessionStartRef.current[sessionId] = Date.now();

      setTabs((prev) =>
        prev.map((t) => ({ ...t, isActive: false })).concat(newTab)
      );
    } catch (error) {
      console.error('Failed to create terminal:', error);
    }
  }, []);

  // Initialize with one tab
  useEffect(() => {
    if (tabs.length === 0) {
      createTab();
    }
  }, [tabs.length, createTab]);

  // Update session time
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab && sessionStartRef.current[activeTab.id]) {
        const elapsed = Math.floor(
          (Date.now() - sessionStartRef.current[activeTab.id]) / 1000
        );
        setSessionTime(elapsed);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTab]);

  // Select a tab
  const selectTab = useCallback((id: string) => {
    setTabs((prev) =>
      prev.map((t) => ({ ...t, isActive: t.id === id }))
    );
  }, []);

  // Close a tab
  const closeTab = useCallback(async (id: string) => {
    try {
      await invoke('close_terminal', { sessionId: id });
      delete sessionStartRef.current[id];

      setTabs((prev) => {
        const remaining = prev.filter((t) => t.id !== id);
        if (remaining.length === 0) {
          return [];
        }
        // If we closed the active tab, activate another one
        const wasActive = prev.find((t) => t.id === id)?.isActive;
        if (wasActive && remaining.length > 0) {
          remaining[remaining.length - 1].isActive = true;
        }
        return remaining;
      });
    } catch (error) {
      console.error('Failed to close terminal:', error);
    }
  }, []);

  // Update tab status
  const updateTabStatus = useCallback((id: string, status: TerminalStatus) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t))
    );
  }, []);

  // Update tab title
  const updateTabTitle = useCallback((id: string, title: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: title || 'Terminal' } : t))
    );
  }, []);

  // Quick action handlers
  const handleYes = useCallback(async () => {
    if (activeTab) {
      await invoke('write_terminal', { sessionId: activeTab.id, data: 'y\n' });
      updateTabStatus(activeTab.id, 'running');
    }
  }, [activeTab, updateTabStatus]);

  const handleNo = useCallback(async () => {
    if (activeTab) {
      await invoke('write_terminal', { sessionId: activeTab.id, data: 'n\n' });
      updateTabStatus(activeTab.id, 'ready');
    }
  }, [activeTab, updateTabStatus]);

  const handleInterrupt = useCallback(async () => {
    if (activeTab) {
      // Send Ctrl+C
      await invoke('write_terminal', { sessionId: activeTab.id, data: '\x03' });
      updateTabStatus(activeTab.id, 'ready');
    }
  }, [activeTab, updateTabStatus]);

  const handleCopy = useCallback(() => {
    // Copy selection to clipboard
    const selection = window.getSelection()?.toString();
    if (selection) {
      navigator.clipboard.writeText(selection);
    }
  }, []);

  return (
    <div className="app">
      <Sidebar
        tabs={tabs}
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onTabSelect={selectTab}
      />
      <div className="main-content">
        <TabBar
          tabs={tabs}
          onTabSelect={selectTab}
          onTabClose={closeTab}
          onNewTab={createTab}
        />
        <div className="terminal-container">
          {tabs.map((tab) => (
            <Terminal
              key={tab.id}
              sessionId={tab.id}
              isActive={tab.isActive}
              onStatusChange={(status) =>
                updateTabStatus(tab.id, status as TerminalStatus)
              }
              onTitleChange={(title) => updateTabTitle(tab.id, title)}
            />
          ))}
        </div>
        <QuickActions
          onYes={handleYes}
          onNo={handleNo}
          onInterrupt={handleInterrupt}
          onCopy={handleCopy}
          showWaitingActions={activeTab?.status === 'waiting'}
        />
        <StatusBar
          status={activeTab?.status || 'idle'}
          cwd={activeTab?.cwd || '~'}
          sessionTime={sessionTime}
        />
      </div>
    </div>
  );
}

export default App;
