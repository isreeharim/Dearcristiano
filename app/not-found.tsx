import Link from "next/link";
export default function Missing() {
  return (
    <main className="lost">
      <img alt="" src="/icon.svg" width={44} />
      <h1>We lost this page.</h1>
      <p>That link may be incomplete or the memory may have been removed.</p>
      <div>
        <Link href="/" className="primary">
          Back to Dear Cristiano
        </Link>
        <Link href="/letters">Read the letters</Link>
      </div>
    </main>
  );
}
