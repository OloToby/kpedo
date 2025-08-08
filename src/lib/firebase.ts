// src/lib/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDYuGaIlAcFD1c9yVZD15Dgr9O7QNfBw1s",
  authDomain: "kpedo-386bd.firebaseapp.com",
  projectId: "kpedo-386bd",
  storageBucket: "kpedo-386bd.firebasestorage.app",
  messagingSenderId: "399748411337",
  appId: "1:399748411337:web:0e9ac053ccd19bdc520218",
  measurementId: "G-XVQGFBDP8X"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);