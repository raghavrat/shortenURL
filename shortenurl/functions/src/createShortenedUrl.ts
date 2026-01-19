import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";
import { nanoid } from "nanoid";

interface CreateUrlData {
  originalUrl: string;
}

interface UrlEntry {
  id: string;
  originalUrl: string;
  shortenedUrl: string;
  createdAt: FirebaseFirestore.Timestamp;
}

export const createShortenedUrl = onCall<CreateUrlData>(async (request) => {
  // Validate user is authenticated
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be authenticated to create URLs");
  }

  const { originalUrl } = request.data;

  // Validate URL is provided
  if (!originalUrl || typeof originalUrl !== "string") {
    throw new HttpsError("invalid-argument", "Original URL is required");
  }

  // Validate URL format
  try {
    new URL(originalUrl);
  } catch {
    throw new HttpsError("invalid-argument", "Invalid URL format");
  }

  const db = getFirestore();
  const shortenedUrl = nanoid(8);

  const docRef = await db.collection("urls").add({
    originalUrl,
    shortenedUrl,
    userId: request.auth.uid,
    createdAt: new Date(),
  });

  const entry: UrlEntry = {
    id: docRef.id,
    originalUrl,
    shortenedUrl,
    createdAt: await docRef.get().then(doc => doc.data()?.createdAt),
  };

  return entry;
});
