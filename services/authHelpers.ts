import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInAnonymously,
  UserCredential
} from "firebase/auth";
import "../firebase"; // make sure firebase is initialized once

const auth = getAuth();

/**
 * 🔹 Sign up a new mentor (with email + password)
 */
export async function signUp(email: string, password: string): Promise<UserCredential> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log("✅ Mentor signed up:", userCredential.user.uid);
    return userCredential;
  } catch (error: any) {
    console.error("❌ Error signing up:", error.message);
    throw error;
  }
}

/**
 * 🔹 Login an existing mentor (with email + password)
 */
export async function login(email: string, password: string): Promise<UserCredential> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log("✅ Mentor logged in:", userCredential.user.uid);
    return userCredential;
  } catch (error: any) {
    console.error("❌ Error logging in:", error.message);
    throw error;
  }
}

/**
 * 🔹 Anonymous login (for regular women users)
 */
export async function anonymousLogin(): Promise<UserCredential> {
  try {
    const userCredential = await signInAnonymously(auth);
    console.log("✅ Anonymous user logged in:", userCredential.user.uid);
    return userCredential;
  } catch (error: any) {
    console.error("❌ Error with anonymous login:", error.message);
    throw error;
  }
}

/**
 * 🔹 Logout (for both mentors & anonymous users)
 */
export async function logout(): Promise<void> {
  try {
    await signOut(auth);
    console.log("✅ User logged out");
  } catch (error: any) {
    console.error("❌ Error logging out:", error.message);
    throw error;
  }
}
