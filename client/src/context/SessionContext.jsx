import { createContext, useState, useEffect, useCallback } from 'react';

export const SessionContext = createContext(null);

const STORAGE_KEY = 'storehub_session';

export function SessionProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setCurrentUser(parsed.user);
        setSessionToken(parsed.token);
      }
    } catch (restoreError) {
      console.warn('[Session] Failed to restore session:', restoreError);
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openSession = useCallback((token, user) => {
    setCurrentUser(user);
    setSessionToken(token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  }, []);

  const closeSession = useCallback(() => {
    setCurrentUser(null);
    setSessionToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const isAuthenticated = !!sessionToken;

  const sessionValue = {
    currentUser,
    sessionToken,
    isAuthenticated,
    isLoading,
    openSession,
    closeSession,
  };

  return (
    <SessionContext.Provider value={sessionValue}>
      {children}
    </SessionContext.Provider>
  );
}
