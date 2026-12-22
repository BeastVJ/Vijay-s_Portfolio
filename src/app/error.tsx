"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="pad">
      The workspace could not load. <button onClick={reset}>Retry</button>{" "}
      <a href="/recruiter">Recruiter view</a>
    </main>
  );
}
