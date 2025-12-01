import React, { createContext, useContext, useState } from "react";
interface AuthState {
  token: string | null;
  name: string | null;
  email: string | null;
  userId: string | null;
  profile: string | null;
  isSubscribed: string | null;
  trialExpiry: string | null;
  freeTrial: string | null;
  phone: string | null;
}
const AuthContext = createContext<{
  auth: AuthState;
  setAuth: React.Dispatch<React.SetStateAction<AuthState>>;
}>({
  auth: {
    token: null,
    name: null,
    email: null,
    userId: null,
    profile: null,
    isSubscribed: null,
    trialExpiry: null,
    freeTrial: null,
    phone: null,
  },
  setAuth: () => {},
});
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [auth, setAuth] = useState<AuthState>({
    token: null,
    name: null,
    email: null,
    userId: null,
    profile: null,
    isSubscribed: null,
    trialExpiry: null,
    freeTrial: null,
    phone: null,
  });
  return (
    <AuthContext.Provider value={{ auth, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => useContext(AuthContext);
