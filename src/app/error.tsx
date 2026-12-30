"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="lost">
      <h1>This page didn&rsquo;t load</h1>
      <p>It may be a brief connection problem.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
