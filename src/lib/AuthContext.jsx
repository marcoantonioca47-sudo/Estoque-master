import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import { base44, supabase } from "@/api/base44Client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const checkUserAuth = useCallback(async () => {
    setIsLoadingAuth(true);
    setAuthError(null);
    let timeoutId;
    try {
      // Never leave the whole app on an infinite spinner if the auth/profile
      // request stalls on a mobile connection or a stale browser session.
      const currentUser = await Promise.race([
        base44.auth.me(),
        new Promise((_, reject) => {
          timeoutId = window.setTimeout(
            () => reject(new Error("A verificação da sessão demorou demais. Entre novamente.")),
            10000
          );
        }),
      ]);
      setUser(currentUser);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Falha ao verificar sessão:", error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoadingAuth(false);
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    checkUserAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setIsAuthenticated(false);
        setAuthChecked(true);
        setIsLoadingAuth(false);
        return;
      }
      window.setTimeout(() => checkUserAuth(), 0);
    });
    return () => subscription.unsubscribe();
  }, [checkUserAuth]);

  const logout = async () => {
    await base44.auth.logout();
  };

  const navigateToLogin = () => {
    window.location.assign(`${import.meta.env.BASE_URL}#/login`);
  };

  const checkAppState = checkUserAuth;

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings: null,
      authChecked,
      logout,
      navigateToLogin,
      checkUserAuth,
      checkAppState,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
