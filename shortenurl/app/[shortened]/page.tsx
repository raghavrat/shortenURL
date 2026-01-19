import { redirect, notFound } from "next/navigation";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Initialize Firebase Admin (only once)
if (!getApps().length) {
  initializeApp({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });
}

const db = getFirestore();

interface PageProps {
  params: Promise<{ shortened: string }>;
}

export default async function RedirectPage({ params }: PageProps) {
  const { shortened } = await params;

  const snapshot = await db
    .collection("urls")
    .where("shortenedUrl", "==", shortened)
    .limit(1)
    .get();

  if (snapshot.empty) {
    notFound();
  }

  const originalUrl = snapshot.docs[0].data().originalUrl;
  redirect(originalUrl);
}
