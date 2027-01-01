import { useCallback, useEffect, useState } from 'react';
import type { Progress, ActivityProgress } from '../types';
import { adventAvailable, readCampaign, writeCampaign } from './advent';
export function useAdvent() {
  const [progress, setProgress] = useState<Progress>({}),
    [error, setError] = useState(''),
    [ready, setReady] = useState(false);
  useEffect(() => {
    const refresh = () => {
      try {
        setProgress(readCampaign(localStorage));
        setError('');
      } catch {
        setError('2027 progress could not be read. Browser storage may be unavailable or invalid.');
      }
      setReady(true);
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('workspace-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('workspace-updated', refresh);
    };
  }, []);
  const update = useCallback(
    (id: string, day: number, changes: Partial<ActivityProgress>, review = false) => {
      if (!adventAvailable(day, new Date(), review)) return false;
      try {
        const current = readCampaign(localStorage);
        const next = {
          ...current,
          [id]: {
            ...(current[id] || { opened: false, tried: false, saved: false, used: false }),
            ...changes,
          },
        };
        writeCampaign(localStorage, next);
        setProgress(next);
        setError('');
        window.dispatchEvent(new Event('workspace-updated'));
        return true;
      } catch {
        setError('2027 progress could not be saved. Your existing saved data was kept.');
        return false;
      }
    },
    [],
  );
  return { progress, error, ready, update };
}
