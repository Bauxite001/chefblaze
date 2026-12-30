"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1>That didn&rsquo;t work</h1>
      <p>Nothing was changed. Check your connection, then try again.</p>
      <button type="button" className="button button-main" onClick={reset}>
        Try again
      </button>
    </>
  );
}
