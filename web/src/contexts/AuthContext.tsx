import { useState, useEffect } from "react";
import { createContext, type ReactNode } from "react";
import { api } from "../services/api";

type AuthContext = {
  isLoading: boolean;
  session: null | UserAPIResponse;
  save: (data: UserAPIResponse) => void;
  updateUserName: (name: string) => void;
  updateUserEmail: (email: string) => void;
  remove: () => void;
};

const LOCAL_STORAGE_KEY = "@refund";

export const AuthContext = createContext({} as AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<null | UserAPIResponse>(null);
  const [isLoading, setIsLoading] = useState(true);

  function save(data: UserAPIResponse) {
    localStorage.setItem(
      `${LOCAL_STORAGE_KEY}:user`,
      JSON.stringify(data.user),
    );
    localStorage.setItem(`${LOCAL_STORAGE_KEY}:token`, data.token);

    api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

    setSession(data);
  }

  function updateUserName(name: string) {
    if (!session) return;

    const updatedUser = { ...session.user, name };

    localStorage.setItem(
      `${LOCAL_STORAGE_KEY}:user`,
      JSON.stringify(updatedUser),
    );
    setSession({ ...session, user: updatedUser });
  }

  function updateUserEmail(email: string) {
    if (!session) return;

    const updatedUser = { ...session.user, email };

    localStorage.setItem(
      `${LOCAL_STORAGE_KEY}:user`,
      JSON.stringify(updatedUser),
    );
    setSession({ ...session, user: updatedUser });
  }

  function remove() {
    setSession(null);

    localStorage.removeItem(`${LOCAL_STORAGE_KEY}:user`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}:token`);

    window.location.assign("/");
  }

  function loadUser() {
    const user = localStorage.getItem(`${LOCAL_STORAGE_KEY}:user`);
    const token = localStorage.getItem(`${LOCAL_STORAGE_KEY}:token`);

    if (token && user) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      setSession({
        token,
        user: JSON.parse(user),
      });
    }

    setIsLoading(false);
  }

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{ session, save, updateUserName, updateUserEmail, isLoading, remove }}
    >
      {children}
    </AuthContext.Provider>
  );
}
