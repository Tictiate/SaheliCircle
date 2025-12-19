import { getAuth } from "firebase/auth";
import { addDoc, collection, getDocs } from "firebase/firestore";
import { db } from "./firebaseClient";

const auth = getAuth();

export async function addPost(data: { title: string; content: string }) {
  const user = auth.currentUser;
  if (!user) throw new Error("No user logged in");

  const docRef = await addDoc(collection(db, "posts"), {
    ...data,
    userId: user.uid,
    createdAt: new Date(),
  });

  return docRef.id;
}

export async function getPosts() {
  const snapshot = await getDocs(collection(db, "posts"));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}
