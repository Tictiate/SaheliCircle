import { db, auth } from "./firebaseClient";
import { addDoc, collection, serverTimestamp, query, orderBy, limit, getDocs, updateDoc, doc, arrayUnion } from "firebase/firestore";

export const createPost = async (content: string, imageUrl?: string) => {
  const user = auth.currentUser;
  if (!user) return;

  await addDoc(collection(db, "posts"), {
    userId: user.uid,
    content,
    imageUrl: imageUrl || null,
    createdAt: serverTimestamp(),
    likes: [],
    commentCount: 0,
  });
};

export const fetchPosts = async () => {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(20));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const likePost = async (postId: string) => {
  const user = auth.currentUser;
  if (!user) return;

  await updateDoc(doc(db, "posts", postId), {
    likes: arrayUnion(user.uid),
  });
};
