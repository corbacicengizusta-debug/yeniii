import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, signOut as firebaseSignOut, signInWithEmailAndPassword, User, setPersistence, browserLocalPersistence, browserSessionPersistence } from 'firebase/auth';
import { doc, getDoc, onSnapshot, query, collection, where, getDocs, limit } from 'firebase/firestore';

interface UserProfile {
  id: string;
  email: string | null;
  fullName: string | null;
  phone?: string | null;
  role: 'user' | 'vip' | 'admin';
  isVip: boolean;
  photoURL?: string | null;
  vipExpiry?: any;
  vipPackage?: string;
  vipStartDate?: any;
  notificationSettings?: {
    email: boolean;
    browser: boolean;
    onlyVip: boolean;
  };
  favoriteTracks?: string[];
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  adminProfile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signIn: (email: string, pass: string, rememberMe?: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  adminProfile: null,
  loading: true,
  signOut: async () => {},
  signIn: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch admin profile for global use (e.g. author photos)
    const fetchAdminProfile = async () => {
      try {
        const q = query(collection(db, 'users'), where('role', '==', 'admin'), limit(1));
        // 3 saniyelik timeout ile admin profile sorgusu
        const adminQueryPromise = getDocs(q);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Admin profile timeout')), 3000)
        );
        const querySnapshot = await Promise.race([adminQueryPromise, timeoutPromise]) as any;
        if (!querySnapshot.empty) {
          const adminDoc = querySnapshot.docs[0];
          setAdminProfile({ id: adminDoc.id, ...adminDoc.data() } as UserProfile);
        }
      } catch (err) {
        console.error('Error fetching admin profile:', err);
        // Hata durumunda loading'i engelleme
      }
    };
    fetchAdminProfile();

    let unsubscribeProfile: (() => void) | null = null;
    
    // Create a fallback timeout just in case Firebase hangs
    // Daha agresif timeout - 2 saniye
    const timeoutId = setTimeout(() => {
      console.warn('Firebase Auth state check timed out after 2s, forcing loading to false');
      setLoading(false);
    }, 2000);

    console.log('Setting up onAuthStateChanged listener...');
    
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('onAuthStateChanged fired, user:', firebaseUser ? 'logged in' : 'not logged in');
      clearTimeout(timeoutId);
      setUser(firebaseUser);
      
      // Cleanup previous profile listener if it exists
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (firebaseUser) {
        // We know the user is logged in, stop the 'loading' state immediately so UI unblocks
        setLoading(false);
        
        // Listen for profile changes
        unsubscribeProfile = onSnapshot(doc(db, 'users', firebaseUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setProfile({ id: docSnap.id, ...docSnap.data() } as UserProfile);
          } else {
            console.warn('No firestore profile found for user', firebaseUser.uid);
            // Default profile creation if missing
            setProfile({
               id: firebaseUser.uid,
               email: firebaseUser.email,
               fullName: firebaseUser.email,
               role: 'user',
               isVip: false
            });
          }
        }, (error) => {
          console.error('Profile snapshot error:', error);
          // Fallback profile if rules completely block access
          setProfile({
             id: firebaseUser.uid,
             email: firebaseUser.email,
             fullName: firebaseUser.email,
             role: 'user',
             isVip: false
          });
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    // Cleanup auth listener and any active profile listeners
    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const signIn = async (emailOrPhone: string, pass: string, rememberMe: boolean = false) => {
    // Set persistence BEFORE signing in
    try {
      const persistencePromise = setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Persistence timeout')), 3000)
      );
      await Promise.race([persistencePromise, timeoutPromise]);
    } catch (err) {
      console.error("setPersistence error:", err);
      // Persistence hatası durumunda bile devam et
    }

    let loginEmail = emailOrPhone.trim();
    // Telefon numarası girilmişse (içinde @ yoksa ve rakam içeriyorsa)
    if (!loginEmail.includes('@') && /\d/.test(loginEmail)) {
      const phoneFormatted = loginEmail.replace(/^0+/, '').replace(/\D/g, '');
      if (phoneFormatted) {
        try {
          // 3 saniyelik timeout ile phone mapping sorgusu
          const phoneDocPromise = getDoc(doc(db, 'phoneAuth', phoneFormatted));
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Phone mapping timeout')), 3000)
          );
          const phoneDoc = await Promise.race([phoneDocPromise, timeoutPromise]) as any;
          if (phoneDoc.exists()) {
            loginEmail = phoneDoc.data().email;
          }
        } catch (err) {
          console.error("Phone mapping fetch error", err);
          // Timeout veya hata durumunda telefon girişi başarısız olmamalı,
          // sadece orijinal değerle devam et (muhtemelen başarısız olacak)
        }
      }
    }

    await signInWithEmailAndPassword(auth, loginEmail, pass);
  };

  return (
    <AuthContext.Provider value={{ user, profile, adminProfile, loading, signOut, signIn }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
