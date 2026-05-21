import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/apiClient';

export function useDataFetch(endpoint, options = {}) {
  const [payload, setPayload] = useState(null);
  const [isWorking, setIsWorking] = useState(!options.skip);
  const [problem, setProblem] = useState(null);

  const fetchData = useCallback(async () => {
    if (!endpoint) return;

    setIsWorking(true);
    setProblem(null);

    try {
      const response = await apiClient(endpoint, {
        method: options.method || 'GET',
      });
      setPayload(response.data);
    } catch (fetchError) {
      setProblem(fetchError.message || 'Something went wrong.');
    } finally {
      setIsWorking(false);
    }
  }, [endpoint, options.method]);

  useEffect(() => {
    if (!options.skip) {
      fetchData();
    }
  }, [fetchData, options.skip]);

  return { payload, isWorking, problem, refetch: fetchData };
}
