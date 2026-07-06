"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { getDocument, setDocument } from "@/lib/firestore";
import { APP_CONFIG } from "@/constants/appConfig";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userData = await getDocument(APP_CONFIG.firebase.collections.users, firebaseUser.uid);
          setUser({ ...firebaseUser, ...userData });
        } catch (err) {
          setUser(firebaseUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (email, password, name) => {
    try {
      setError(null);
      const userCredential = await authService.register(email, password, name);

      const userData = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: name || userCredential.user.displayName || "",
        role: "USER",
        createdAt: new Date().toISOString(),
        emailVerified: userCredential.user.emailVerified,
      };

      await setDocument(APP_CONFIG.firebase.collections.users, userCredential.user.uid, userData);
      setUser({ ...userCredential.user, ...userData });
      return { success: true, user: { ...userCredential.user, ...userData } };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const signIn = async (email, password) => {
    try {
      setError(null);
      const userCredential = await authService.login(email, password);

      const userData = await getDocument(APP_CONFIG.firebase.collections.users, userCredential.user.uid);
      setUser({ ...userCredential.user, ...userData });
      return { success: true, user: { ...userCredential.user, ...userData } };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const signInWithGoogle = async () => {
    try {
      setError(null);
      const { signInWithPopup, GoogleAuthProvider } = await import("firebase/auth");
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);

      const userData = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName || "",
        photoURL: userCredential.user.photoURL || "",
        role: "USER",
        createdAt: new Date().toISOString(),
        emailVerified: userCredential.user.emailVerified,
      };

      await setDocument(APP_CONFIG.firebase.collections.users, userCredential.user.uid, userData, { merge: true });
      setUser({ ...userCredential.user, ...userData });
      return { success: true, user: { ...userCredential.user, ...userData } };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      await authService.logout();
      setUser(null);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const resetPassword = async (email) => {
    try {
      setError(null);
      await authService.resetPassword(email);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const updateUserProfile = async (data) => {
    try {
      setError(null);
      const { updateProfile } = await import("firebase/auth");
      if (data.displayName) {
        await updateProfile(auth.currentUser, { displayName: data.displayName });
      }

      await setDocument(APP_CONFIG.firebase.collections.users, user.uid, data, { merge: true });
      setUser({ ...user, ...data });
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const value = {
    user,
    loading,
    error,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
    updateUserProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === "ADMIN",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
