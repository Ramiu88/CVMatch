import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    auth
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  const value = {
    user,
    ready,
    async login(data) {
      const r = await auth.login(data);
      setUser(r.user);
    },
    async register(data) {
      const r = await auth.register(data);
      setUser(r.user);
    },
    logout() {
      auth.logout();
      setUser(null);
    },
    async deleteAccount() {
      await auth.deleteAccount();
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
