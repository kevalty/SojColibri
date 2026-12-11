'use client';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Arial, sans-serif', padding: 40 }}>
        <h1>The shop is not available right now</h1>
        <p>Check your connection and try again.</p>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
