import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";

interface GetUrlData {
  shortCode: string;
}

interface GetUrlResponse {
  originalUrl: string;
}

export const getOriginalUrl = onCall<GetUrlData>(async (request) => {
  const { shortCode } = request.data;

  if (!shortCode || typeof shortCode !== "string") {
    throw new HttpsError("invalid-argument", "Short code is required");
  }

  const db = getFirestore();

  const snapshot = await db
    .collection("urls")
    .where("shortenedUrl", "==", shortCode)
    .limit(1)
    .get();

  if (snapshot.empty) {
    throw new HttpsError("not-found", "URL not found");
  }

  const doc = snapshot.docs[0];
  const originalUrl = doc.data().originalUrl;

  return { originalUrl } as GetUrlResponse;
});
