import { useCallback, useEffect, useState } from 'react';
import { emptyWorkspace, readWorkspace, writeWorkspace, type Workspace } from './workspace';
export function useWorkspace() {
  const [workspace, setWorkspace] = useState<Workspace>(emptyWorkspace);
  const [error, setError] = useState('');
  useEffect(() => {
    const refresh = () => {
      try {
        setWorkspace(readWorkspace(localStorage));
        setError('');
      } catch {
        setError('Workspace could not be read. Browser storage may be unavailable or contain invalid data.');
      }
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('workspace-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('workspace-updated', refresh);
    };
  }, []);
  const update = useCallback((fn: (current: Workspace) => Workspace) => {
    try {
      const next = fn(readWorkspace(localStorage));
      writeWorkspace(localStorage, next);
      setWorkspace(next);
      window.dispatchEvent(new Event('workspace-updated'));
      setError('');
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Workspace could not be saved.');
      return false;
    }
  }, []);
  return { workspace, error, update };
}
