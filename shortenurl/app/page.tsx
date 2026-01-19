"use client";

import { useState, useEffect } from "react";
import { httpsCallable } from "firebase/functions";
import { functions } from "./login";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "./context/AuthContext";

interface UrlEntry {
  id: string;
  originalUrl: string;
  shortenedUrl: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [urls, setUrls] = useState<UrlEntry[]>([]);
  const { user, logout } = useAuth();

  const fetchUrls = async () => {
    if (!user) {
      setUrls([]);
      return;
    }
    const getUserUrls = httpsCallable<void, { urls: UrlEntry[] }>(functions, "getUserUrls");
    const result = await getUserUrls();
    setUrls(result.data.urls);
  };

  useEffect(() => {
    fetchUrls();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const createShortenedUrl = httpsCallable<{ originalUrl: string }, UrlEntry>(functions, "createShortenedUrl");
    await createShortenedUrl({ originalUrl: url });
    setUrl("");
    await fetchUrls();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-xl flex-col items-center gap-8 px-6 py-16">
        <div className="flex w-full items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
            URL Shortener
          </h1>
          {user && (
            <Button variant="outline" size="sm" onClick={logout}>
              Logout
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="w-full">
          <Field>
            <FieldLabel htmlFor="url">URL to shorten</FieldLabel>
            <Input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/very-long-url"
            />
            <FieldDescription>
              Enter the long URL you want to shorten
            </FieldDescription>
          </Field>

          <Button type="submit" className="mt-4 w-full">
            Shorten URL
          </Button>
        </form>

        {user && (
          <div className="w-full">
            <h2 className="text-lg font-semibold text-black dark:text-zinc-50 mb-4">
              Your Shortened URLs
            </h2>
            {urls.length === 0 ? (
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                No shortened URLs yet. Create one above!
              </p>
            ) : (
              <ul className="space-y-3">
                {urls.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900"
                  >
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                      {entry.originalUrl}
                    </p>
                    <p className="text-sm font-medium text-black dark:text-zinc-50 mt-1">
                      <a
                        href={`/${entry.shortenedUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {typeof window !== "undefined" ? window.location.origin : ""}/{entry.shortenedUrl}
                      </a>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `${window.location.origin}/${entry.shortenedUrl}`
                          );
                        }}
                        className="ml-2 text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                      >
                        Copy
                      </button>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
