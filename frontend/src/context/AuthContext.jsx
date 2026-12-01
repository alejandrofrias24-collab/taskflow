import {
 createContext,
 useCallback,
 useEffect,
 useState
}
from "react";

import {
 profile
}
from "../services/authService";

const IDLE_TIMEOUT_MS = 10 * 60 * 1000;

export const AuthContext =
createContext();

export const AuthProvider =
({ children }) => {

 const [user,setUser] =
 useState(null);

 const [loading,
 setLoading] =
 useState(true);

 useEffect(() => {
   loadUser();
 }, []);

 const loadUser =
 async () => {

  try {

    const data =
    await profile();

    setUser({
 ...data.usuario,
 rol:data.usuario.rol
});

  } catch {

    setUser(null);

  } finally {

    setLoading(false);

  }

 };

 const logout = useCallback(() => {
  localStorage.removeItem("token");
  setUser(null);
 }, []);

 useEffect(() => {
  if (loading || !user) return undefined;

  let timeoutId;
  const resetIdleTimeout = () => {
   window.clearTimeout(timeoutId);
   timeoutId = window.setTimeout(() => {
    logout();
    window.location.assign("/login");
   }, IDLE_TIMEOUT_MS);
  };

  const activityEvents = ["mousedown", "mousemove", "keydown", "scroll", "touchstart", "click"];
  activityEvents.forEach((eventName) => {
   window.addEventListener(eventName, resetIdleTimeout, { passive: true });
  });

  const handleStorageChange = (event) => {
   if (event.key === "token" && !event.newValue) {
    setUser(null);
   }
  };
  window.addEventListener("storage", handleStorageChange);
  resetIdleTimeout();

  return () => {
   window.clearTimeout(timeoutId);
   activityEvents.forEach((eventName) => {
    window.removeEventListener(eventName, resetIdleTimeout);
   });
   window.removeEventListener("storage", handleStorageChange);
  };
 }, [loading, user, logout]);

 return (

  <AuthContext.Provider
   value={{
    user,
    setUser,
    logout,
    loading
   }}
  >
   {children}
  </AuthContext.Provider>

 );

};
