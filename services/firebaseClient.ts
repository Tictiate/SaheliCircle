// firebaseClient.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDwzxPfDqECI14d290I_OY0dB8vVEg6Pic",
  authDomain: "sahelicircle.firebaseapp.com",
  projectId: "sahelicircle",
  storageBucket: "sahelicircle.firebasestorage.app",
  messagingSenderId: "566660654022",
  appId: "1:566660654022:web:82b12aa6fd231549c508c7",
  measurementId: "G-V0NBBY0V4P"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
