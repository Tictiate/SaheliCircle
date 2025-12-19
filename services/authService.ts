import { auth } from "./firebaseClient";
import { signInAnonymously, signInWithEmailAndPassword, signOut } from "firebase/auth";

export const anonymousLogin = async () => {
  const result = await signInAnonymously(auth);
  return result.user;
};

export const mentorLogin = async (email: string, password: string) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

export const logout = async () => {
  await signOut(auth);
};
