import { useEffect, useState } from "react";
import { fetchMe } from "./session.js";

// For the Tiffin and Laundry pages: who is logged in? undefined = still checking, null = nobody.
export function useAccount() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    fetchMe().then(setUser, () => setUser(null));
  }, []);
  return user;
}
