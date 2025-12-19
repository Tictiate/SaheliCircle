import { getAuth } from "firebase/auth";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebaseClient";

export async function sendMessage(receiverId: string, text: string) {
  const user = getAuth().currentUser;
  if (!user) throw new Error("No user logged in");

  await addDoc(collection(db, "messages"), {
    senderId: user.uid,
    receiverId,
    text,
    createdAt: new Date(),
  });
}

export async function getMessages(withUserId: string) {
  const user = getAuth().currentUser;
  if (!user) throw new Error("No user logged in");

  const q = query(
    collection(db, "messages"),
    where("senderId", "in", [user.uid, withUserId]),
    where("receiverId", "in", [user.uid, withUserId])
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}
