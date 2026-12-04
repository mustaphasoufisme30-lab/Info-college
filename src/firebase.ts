import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signOut, onAuthStateChanged, getRedirectResult } from 'firebase/auth';

// Configuration Firebase de l'application INFORMATIQUE COLLÈGE (projet informatique-college)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBNddOqA0RutNj8RyI1_TNl3fFBzBpMSUk',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'informatique-college.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'informatique-college',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'informatique-college.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '744489540297',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:744489540297:web:2cf60cd9cb03e034878b18',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-2G57Q434JN',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export async function signInProfWithGoogle() {
  const { signInWithPopup } = await import('firebase/auth');
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutProf() {
  await signOut(auth);
}

export { onAuthStateChanged };

// ... LE RESTE DE TON FICHIER, tu le laisses comme avant, à partir de STUDENT_ID_KEY
const STUDENT_ID_KEY = 'infocollege_student_id';
const PENDING_REQ_KEY = 'infocollege_pending_request_id';
const PARENT_ID_KEY = 'infocollege_parent_id';

export function getSavedStudentId(): string | null {
  try {
    return window.localStorage.getItem(STUDENT_ID_KEY);
  } catch {
    return null;
  }
}

export function saveStudentId(id: string): void {
  try {
    window.localStorage.setItem(STUDENT_ID_KEY, id);
    window.localStorage.removeItem(PENDING_REQ_KEY);
  } catch {
    // Ignore storage errors in restricted iframes
  }
}

export function getPendingRequestId(): string | null {
  try {
    return window.localStorage.getItem(PENDING_REQ_KEY);
  } catch {
    return null;
  }
}

export function savePendingRequestId(id: string): void {
  try {
    window.localStorage.setItem(PENDING_REQ_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export function clearStudentSession(): void {
  try {
    window.localStorage.removeItem(STUDENT_ID_KEY);
    window.localStorage.removeItem(PENDING_REQ_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getSavedParentId(): string | null {
  try {
    return window.localStorage.getItem(PARENT_ID_KEY);
  } catch {
    return null;
  }
}

export function saveParentId(id: string): void {
  try {
    window.localStorage.setItem(PARENT_ID_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export function clearParentSession(): void {
  try {
    window.localStorage.removeItem(PARENT_ID_KEY);
  } catch {
    // Ignore storage errors
  }
}
