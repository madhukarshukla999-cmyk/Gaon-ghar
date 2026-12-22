import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getOwnerId } from './api.js';

// Holds the "My Listings" count shown in the header badge.
const OwnerContext = createContext({ count: 0, refreshCount: () => {} });

export function OwnerProvider({ children }) {
  const [count, setCount] = useState(0);

  const refreshCount = useCallback(async () => {
    try {
      const mine = await api(`/api/listings?ownerId=${encodeURIComponent(getOwnerId())}`);
      setCount(mine.length);
    } catch (e) {
      setCount(0);
    }
  }, []);

  useEffect(() => { refreshCount(); }, [refreshCount]);

  return <OwnerContext.Provider value={{ count, refreshCount }}>{children}</OwnerContext.Provider>;
}

export const useOwner = () => useContext(OwnerContext);
