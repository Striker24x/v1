import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { mockSignIn, mockSignOut, mockSignUp, mockVerifyEmail, mockForgotPassword, mockResetPassword } from '../lib/mockAuth';
import { User } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType {
  session: any | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string, userData: { first_name: string; last_name: string; phone: string; address?: string; city?: string; zip_code?: string }) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing mock session in localStorage
    const mockSession = localStorage.getItem('mockSession');
    if (mockSession) {
      try {
        const userData = JSON.parse(mockSession);
        setUser(userData);
        setSession({ user: userData });
      } catch (error) {
        localStorage.removeItem('mockSession');
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const mockUser = await mockSignIn(email, password);
      setUser(mockUser);
      setSession({ user: mockUser });
      // Store session in localStorage for persistence
      localStorage.setItem('mockSession', JSON.stringify(mockUser));
      toast.success('Erfolgreich angemeldet');
    } catch (error: any) {
      toast.error(error.message || 'Anmeldung fehlgeschlagen');
      throw error;
    }
  };

  const signOut = async () => {
    await mockSignOut();
    setUser(null);
    setSession(null);
    localStorage.removeItem('mockSession');
    toast.success('Erfolgreich abgemeldet');
  };

  const signUp = async (
    email: string,
    password: string, // Wird nicht mehr verwendet, aber für Kompatibilität behalten
    userData: { first_name: string; last_name: string; phone: string; address?: string; city?: string; zip_code?: string }
  ) => {
    try {
      const mockUser = await mockSignUp(email, password, userData);
      // NICHT automatisch einloggen - Kunde muss erst E-Mail verifizieren und Passwort setzen
      // setUser(mockUser);
      // setSession({ user: mockUser });
      // localStorage.setItem('mockSession', JSON.stringify(mockUser));
      // toast.success wird bereits in RegisterForm angezeigt
    } catch (error: any) {
      toast.error(error.message || 'Registrierung fehlgeschlagen');
      throw error;
    }
  };

  const verifyEmail = async (token: string) => {
    try {
      await mockVerifyEmail(token);
      toast.success('E-Mail erfolgreich verifiziert');
    } catch (error: any) {
      toast.error(error.message || 'E-Mail-Verifizierung fehlgeschlagen');
      throw error;
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      await mockForgotPassword(email);
      toast.success('Passwort-Reset-Link wurde an Ihre E-Mail gesendet');
    } catch (error: any) {
      toast.error(error.message || 'Fehler beim Senden des Reset-Links');
      throw error;
    }
  };

  const resetPassword = async (token: string, newPassword: string) => {
    try {
      await mockResetPassword(token, newPassword);
      toast.success('Passwort erfolgreich zurückgesetzt');
    } catch (error: any) {
      toast.error(error.message || 'Fehler beim Zurücksetzen des Passworts');
      throw error;
    }
  };

  const value: AuthContextType = {
    session,
    user,
    loading,
    signIn,
    signOut,
    signUp,
    verifyEmail,
    forgotPassword,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};