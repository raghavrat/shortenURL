# URL Shortener

A simple URL shortening service built with Next.js and Firebase.

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Firebase Cloud Functions (v2)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth (email/password)
- **UI Components**: Radix UI primitives with custom styling

## Features

- User authentication (login/register with email and password)
- Create shortened URLs for authenticated users
- View all your shortened URLs in a dashboard
- Copy shortened URLs to clipboard
- Automatic redirect when visiting shortened URLs

## Project Structure

```
shortenurl/
├── app/
│   ├── [shortened]/page.tsx   # Dynamic route for URL redirects
│   ├── context/AuthContext.tsx # Auth state management
│   ├── login/page.tsx         # Login page
│   ├── login.ts               # Firebase client configuration
│   ├── layout.tsx             # Root layout with AuthProvider
│   └── page.tsx               # Home page with URL shortening form
├── components/ui/             # Reusable UI components (Button, Input, Field, etc.)
├── functions/src/             # Firebase Cloud Functions
│   ├── createShortenedUrl.ts  # Creates a new shortened URL
│   ├── getUserUrls.ts         # Fetches all URLs for authenticated user
│   ├── getOriginalUrl.ts      # Retrieves original URL from short code
│   └── index.ts               # Functions entry point
└── lib/                       # Utility functions
```

## Cloud Functions

### 1. `createShortenedUrl`

**Purpose**: Creates a new shortened URL for authenticated users.

**How it works**:
1. Checks if the user is authenticated - throws `unauthenticated` error if not
2. Validates that `originalUrl` is provided and is a string
3. Validates the URL format using the `URL` constructor - throws `invalid-argument` if malformed
4. Generates an 8-character unique short code using `nanoid`
5. Stores a new document in the `urls` Firestore collection with:
   - `originalUrl`: the full URL to redirect to
   - `shortenedUrl`: the 8-character code
   - `userId`: the authenticated user's UID
   - `createdAt`: timestamp
6. Returns the created entry with `id`, `originalUrl`, `shortenedUrl`, and `createdAt`

### 2. `getUserUrls`

**Purpose**: Retrieves all shortened URLs created by the authenticated user.

**How it works**:
1. Checks if user is authenticated - throws `unauthenticated` error if not
2. Queries Firestore `urls` collection filtering by `userId == request.auth.uid`
3. Orders results by `createdAt` descending (newest first)
4. Maps the documents to an array of `{ id, originalUrl, shortenedUrl }` objects
5. Returns `{ urls: [...] }`

### 3. `getOriginalUrl`

**Purpose**: Looks up the original URL from a short code (used for redirects).

**How it works**:
1. Validates that `shortCode` is provided and is a string
2. Queries Firestore `urls` collection where `shortenedUrl == shortCode`, limited to 1 result
3. If no document found, throws `not-found` error
4. Returns `{ originalUrl }` if found

Note: This function doesn't require authentication, allowing anyone with the short link to be redirected.

## How It Works

1. **Authentication**: Users must sign in to create shortened URLs. The app uses Firebase Auth with email/password authentication. Unauthenticated users are redirected to `/login`.

2. **URL Creation**: When a user submits a URL, the `createShortenedUrl` Cloud Function validates, generates a short code, and stores the mapping in Firestore.

3. **URL Redirection**: When someone visits `/{shortCode}`, the dynamic route queries Firestore and redirects to the original URL (or shows 404 if not found).

4. **Dashboard**: Authenticated users can see all their shortened URLs on the home page, ordered by creation date (newest first).

## Setup

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in your Firebase configuration
3. Install dependencies:
   ```bash
   npm install
   cd functions && npm install
   ```
4. Deploy Firebase Functions:
   ```bash
   firebase deploy --only functions
   ```
5. Run the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

See `.env.example` for required Firebase configuration variables:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
