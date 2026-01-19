import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";

interface UrlEntry {
  id: string;
  originalUrl: string;
  shortenedUrl: string;
}

export const getUserUrls = onCall(async (request) => {
  // Validate user is authenticated
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated to fetch URLs");
  }

  const db = getFirestore();

  const snapshot = await db
    .collection("urls")
    .where("userId", "==", request.auth.uid)
    .orderBy("createdAt", "desc")
    .get();

  const urls: UrlEntry[] = snapshot.docs.map((doc) => ({
    id: doc.id,
    originalUrl: doc.data().originalUrl,
    shortenedUrl: doc.data().shortenedUrl,
  }));

  return { urls };
});
