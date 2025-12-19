import { getAuth } from "firebase/auth";
import { addDoc, collection } from "firebase/firestore";
import { db } from "./firebaseClient";

export async function submitReport(content: string, type: string = "abuse") {
  const user = getAuth().currentUser;
  if (!user) throw new Error("No user logged in");

  const docRef = await addDoc(collection(db, "reports"), {
    userId: user.uid,
    type,
    content,
    createdAt: new Date(),
  });

  return docRef.id;
}
