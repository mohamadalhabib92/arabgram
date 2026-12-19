import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FLUENCY_KEY, loadFluency, type FluencyLog } from '@/lib/fluency';

/** Lecture seule de l’historique de fluidité. N’ouvre pas `arabgram@v1`. */
export function useFluencyLog(): FluencyLog {
  const [log, setLog] = useState<FluencyLog>({ checks: [] });
  const load = useCallback(() => {
    loadFluency(AsyncStorage, FLUENCY_KEY)
      .then((log) => setLog(log))
      .catch(() => setLog({ checks: [] }));
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  return log;
}
