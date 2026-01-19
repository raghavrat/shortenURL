import { initializeApp } from "firebase-admin/app";

initializeApp();

export { createShortenedUrl } from "./createShortenedUrl";
export { getUserUrls } from "./getUserUrls";
export { getOriginalUrl } from "./getOriginalUrl";
