import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle  = ()    => signInWithPopup(auth, googleProvider);
export const signInEmail       = (e,p) => signInWithEmailAndPassword(auth, e, p);
export const signUpEmail       = (e,p) => createUserWithEmailAndPassword(auth, e, p);
export const resetPassword     = (e)   => sendPasswordResetEmail(auth, e);
export const firebaseLogOut    = ()    => signOut(auth);
export const onAuthChange      = (cb)  => onAuthStateChanged(auth, cb);
export { auth };
