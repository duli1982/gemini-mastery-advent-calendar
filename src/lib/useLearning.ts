import { useCallback, useEffect, useState } from 'react';
import { emptyLearning, readLearning, writeLearning, type LearningState } from './learning';
export function useLearning() {
  const [ready, setReady] = useState(false);
  const [learning, setLearning] = useState<LearningState>(emptyLearning),
    [error, setError] = useState('');
  useEffect(() => {
    const refresh = () => {
      try {
        setLearning(readLearning(localStorage));
        setError('');
      } catch {
        setError('Learning saves could not be read. Browser storage may be unavailable or invalid.');
      } finally {
        setReady(true);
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
  const update = useCallback((fn: (current: LearningState) => LearningState) => {
    try {
      const next = fn(readLearning(localStorage));
      writeLearning(localStorage, next);
      setLearning(next);
      setError('');
      window.dispatchEvent(new Event('workspace-updated'));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Learning saves could not be updated.');
      return false;
    }
  }, []);
  return { learning, error, update, ready };
}
