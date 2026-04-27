import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuthStore, AppUser } from './authStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setAppUser, setLoading } = useAuthStore();

  useEffect(() => {
    let unsubscribeAppUser: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Subscribe to user document changes
        unsubscribeAppUser = onSnapshot(
          doc(db, 'users', firebaseUser.uid),
          (snapshot) => {
            if (snapshot.exists()) {
              setAppUser({ id: snapshot.id, ...snapshot.data() } as AppUser);
            } else {
              setAppUser(null);
            }
            setLoading(false);
          },
          (error) => {
            console.error("Error fetching user data:", error);
            setLoading(false);
          }
        );
      } else {
        setAppUser(null);
        setLoading(false);
        if (unsubscribeAppUser) unsubscribeAppUser();
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeAppUser) unsubscribeAppUser();
    };
  }, [setUser, setAppUser, setLoading]);

  return <>{children}</>;
}
