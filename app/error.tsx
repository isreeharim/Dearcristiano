"use client";
import Link from "next/link";
export default function PageError({ retry }: { retry: () => void }) {
  return (
    <main className="lost">
      <img alt="" src="/icon.svg" width={44} />
      <h1>We couldn’t load this page.</h1>
      <p role="alert">
        If you were submitting a memory, check your passport before sending it
        again.
      </p>
      <div>
        <button className="primary" onClick={retry}>
          Try again
        </button>
        <Link href="/fan-passport">Fan Passport</Link>
        <Link href="/">Home</Link>
      </div>
    </main>
  );
}
