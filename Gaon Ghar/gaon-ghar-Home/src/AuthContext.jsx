import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
import { fetchMe, logout as apiLogout } from './session.js';

// Holds the logged-in user (or null) and the "My Listings" header badge count.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    try {
      setUser(await fetchMe());
    } catch (e) {
      setUser(null);
    }
  }, []);

  const refreshCount = useCallback(async () => {
    if (!user || user.role !== 'provider' || !user.services.includes('rooms')) return setCount(0);
    try {
      setCount((await api('/api/listings?mine=1')).length);
    } catch (e) {
      setCount(0);
    }
  }, [user]);

  const logout = useCallback(async () => {
    try { await apiLogout(); } catch (e) { /* cookie cleared or server down; log out locally anyway */ }
    setUser(null);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { refreshCount(); }, [refreshCount]);

  return (
    <AuthContext.Provider value={{ user, loading: user === undefined, setUser, refresh, logout, count, refreshCount }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
