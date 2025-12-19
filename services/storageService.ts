import { storage, auth } from "./firebaseClient";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export const uploadImage = async (uri: string) => {
  const user = auth.currentUser;
  if (!user) return null;

  const response = await fetch(uri);
  const blob = await response.blob();
  const storageRef = ref(storage, `posts/${user.uid}/${Date.now()}`);
  await uploadBytes(storageRef, blob);
  return await getDownloadURL(storageRef);
};
