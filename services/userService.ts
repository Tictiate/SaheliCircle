import { db, auth } from "./firebaseClient";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export const createUserProfile = async (role: "anonymous" | "mentor") => {
  const user = auth.currentUser;
  if (!user) return;

  await setDoc(doc(db, "users", user.uid), {
    role,
    createdAt: serverTimestamp(),
    lastActive: serverTimestamp(),
  }, { merge: true });
};

