"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Georgia, serif", background: "#f3efe6", color: "#1c2430" }}>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "6rem 1rem", textAlign: "center" }}>
          <p style={{ letterSpacing: "0.16em", textTransform: "uppercase", fontSize: 12 }}>500</p>
          <h1 style={{ fontSize: 40, fontWeight: 500 }}>The desk hit an unexpected error.</h1>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, background: "#1e4a38", color: "#f6f1e6", border: 0, borderRadius: 6, padding: "0.6rem 1rem" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
