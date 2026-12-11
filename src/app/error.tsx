'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="help" role="alert">
      <h1>Something went wrong</h1>
      <p>Check your connection and try again.</p>
      <p><button className="btn" onClick={reset}>Try again</button></p>
    </div>
  );
}
