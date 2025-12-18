import { useCallback, useEffect } from 'react';
import './QuickActions.css';

interface QuickActionsProps {
  onYes: () => void;
  onNo: () => void;
  onInterrupt: () => void;
  onCopy: () => void;
  showWaitingActions?: boolean;
}

export function QuickActions({
  onYes,
  onNo,
  onInterrupt,
  onCopy,
  showWaitingActions = false,
}: QuickActionsProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Check for Cmd (Mac) or Ctrl (Windows/Linux)
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      if (isCmdOrCtrl) {
        switch (e.key.toLowerCase()) {
          case 'y':
            e.preventDefault();
            onYes();
            break;
          case 'n':
            if (e.shiftKey) {
              // Cmd+Shift+N might be used for something else
              return;
            }
            e.preventDefault();
            onNo();
            break;
          case '.':
            e.preventDefault();
            onInterrupt();
            break;
          case 'c':
            if (e.shiftKey) {
              e.preventDefault();
              onCopy();
            }
            break;
        }
      }
    },
    [onYes, onNo, onInterrupt, onCopy]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="quick-actions">
      <div className="quick-actions-group">
        {showWaitingActions && (
          <>
            <button className="quick-action yes" onClick={onYes} title="Yes (⌘Y)">
              <span className="action-icon">✓</span>
              <span className="action-label">Yes</span>
              <span className="action-shortcut">⌘Y</span>
            </button>
            <button className="quick-action no" onClick={onNo} title="No (⌘N)">
              <span className="action-icon">✕</span>
              <span className="action-label">No</span>
              <span className="action-shortcut">⌘N</span>
            </button>
          </>
        )}
        <button className="quick-action interrupt" onClick={onInterrupt} title="Interrupt (⌘.)">
          <span className="action-icon">⏹</span>
          <span className="action-label">Stop</span>
          <span className="action-shortcut">⌘.</span>
        </button>
        <button className="quick-action copy" onClick={onCopy} title="Copy (⌘⇧C)">
          <span className="action-icon">📋</span>
          <span className="action-label">Copy</span>
          <span className="action-shortcut">⌘⇧C</span>
        </button>
      </div>
    </div>
  );
}
