import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase.js';

const AuthContext = createContext(null);
const LOCAL_USER_KEY = 'yebaz_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function ensureUserProfile(firebaseUser) {
    if (!firebaseUser || !db) return null;
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const existing = { id: snap.id, ...snap.data() };
        setProfile(existing);
        return existing;
      }
      const newProfile = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'Yebaz Customer',
        email: firebaseUser.email || '',
        phone: '',
        role: 'customer',
        addresses: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await setDoc(userRef, newProfile);
      const localProfile = { ...newProfile, createdAt: new Date(), updatedAt: new Date() };
      setProfile(localProfile);
      return localProfile;
    } catch (err) {
      // If another auth listener just created the doc concurrently, re-read it instead of failing
      try {
        const retrySnap = await getDoc(userRef);
        if (retrySnap.exists()) {
          const existing = { id: retrySnap.id, ...retrySnap.data() };
          setProfile(existing);
          return existing;
        }
      } catch {
        // ignore retry error
      }
      console.warn('Could not load/create user profile:', err.message);
      const fallback = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'Yebaz Customer',
        email: firebaseUser.email || '',
        phone: '',
        role: 'customer',
        addresses: []
      };
      setProfile(fallback);
      return fallback;
    }
  }

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      try {
        const saved = localStorage.getItem(LOCAL_USER_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser(parsed);
          setProfile(parsed);
        }
      } catch {
        // ignore
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && db) {
        await ensureUserProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function signUp({ name, phone, email, password }) {
    if (!isFirebaseConfigured || !auth) {
      const demo = {
        uid: `demo-${Date.now()}`,
        name: name || 'Yebaz Customer',
        email,
        phone: phone || '',
        role: email?.toLowerCase() === 'admin@yebazug.com' ? 'admin' : 'customer',
        addresses: [],
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      setProfile(demo);
      return demo;
    }

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
      await updateProfile(cred.user, { displayName: name });
    }
    const userRef = doc(db, 'users', cred.user.uid);
    const data = {
      uid: cred.user.uid,
      name: name || 'Yebaz Customer',
      email: cred.user.email,
      phone: phone || '',
      role: 'customer',
      addresses: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(userRef, data);
    setProfile({ ...data, createdAt: new Date(), updatedAt: new Date() });
    return cred.user;
  }

  async function signIn({ email, password }) {
    if (!isFirebaseConfigured || !auth) {
      const demo = {
        uid: email?.toLowerCase().includes('admin') ? 'demo-admin' : 'demo-customer',
        name: email?.toLowerCase().includes('admin') ? 'Yebaz Admin' : 'Yebaz Customer',
        email,
        phone: '+256 789 263 316',
        role: email?.toLowerCase() === 'admin@yebazug.com' ? 'admin' : 'customer',
        addresses: []
      };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      setProfile(demo);
      return demo;
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }

  async function signInWithGoogle() {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      const demo = {
        uid: 'demo-google-user',
        name: 'Google Customer',
        email: 'customer@yebaz.ug',
        phone: '',
        role: 'customer',
        addresses: []
      };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      setProfile(demo);
      return demo;
    }
    const cred = await signInWithPopup(auth, googleProvider);
    setUser(cred.user);
    await ensureUserProfile(cred.user);
    return cred.user;
  }

  async function resetPassword(email) {
    if (!isFirebaseConfigured || !auth) return true;
    await sendPasswordResetEmail(auth, email);
    return true;
  }

  async function logout() {
    if (!isFirebaseConfigured || !auth) {
      localStorage.removeItem(LOCAL_USER_KEY);
      setUser(null);
      setProfile(null);
      return;
    }
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }

  async function updateUserProfile(updates) {
    if (!user) return;
    const allowed = {};
    if (typeof updates.name === 'string') allowed.name = updates.name.trim();
    if (typeof updates.phone === 'string') allowed.phone = updates.phone.trim();
    if (Array.isArray(updates.addresses)) allowed.addresses = updates.addresses;

    if (!isFirebaseConfigured || !db) {
      const next = { ...(profile || user), ...allowed, updatedAt: new Date().toISOString() };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(next));
      setUser(next);
      setProfile(next);
      return next;
    }

    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      ...allowed,
      updatedAt: serverTimestamp()
    });
    setProfile((prev) => ({ ...(prev || {}), ...allowed, updatedAt: new Date() }));
  }

  const ADMIN_EMAILS = ['admin@yebazug.com'];
  const isAdmin =
    profile?.role === 'admin' ||
    ADMIN_EMAILS.includes(String(user?.email || profile?.email || '').toLowerCase());

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isFirebaseConfigured,
        signUp,
        signIn,
        signInWithGoogle,
        resetPassword,
        logout,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
