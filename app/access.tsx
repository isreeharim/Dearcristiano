"use client";
import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { LockKeyhole, Download } from "lucide-react";
import { api, fields } from "./client";

export function StaffAccess({
  unlock,
}: {
  unlock: (key: string) => Promise<void>;
}) {
  const [mode, setMode] = useState<"key" | "mfa">();
  const [error, fail] = useState("");
  const [busy, wait] = useState(false);
  const [challenge, ask] = useState<{
    client: SupabaseClient;
    id: string;
    qr?: string;
  }>();
  useEffect(() => {
    api("staff-mode")
      .then((d) => setMode(d.mfa ? "mfa" : "key"))
      .catch(() => fail("Sign-in unavailable. Reload to retry."));
  }, []);
  async function login(form: FormData) {
    const read = (key: string) => String(form.get(key) || "");
    if (mode === "key") return unlock(read("key"));
    if (challenge) {
      const { data, error } =
        await challenge.client.auth.mfa.challengeAndVerify({
          factorId: challenge.id,
          code: read("code"),
        });
      if (error || !data)
        throw Error("Check your authenticator code and try again.");
      ask(undefined);
      await unlock("mfa." + data.access_token);
      return;
    }
    const { createClient } = await import("@supabase/supabase-js");
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
          storageKey: "staff",
        },
      },
    );
    const { error } = await client.auth.signInWithPassword({
      email: read("email"),
      password: read("key"),
    });
    if (error) throw Error("Check your email and password.");
    const factors = await client.auth.mfa.listFactors();
    if (factors.error) throw Error("Could not check your authenticator.");
    const factor = factors.data.totp[0];
    if (factor) return ask({ client, id: factor.id });
    const setup = await client.auth.mfa.enroll({
      factorType: "totp",
      issuer: "Dear Cristiano",
    });
    if (setup.error) throw Error("Could not set up two-factor authentication.");
    ask({ client, id: setup.data.id, qr: setup.data.totp.qr_code });
  }
  return (
    <form
      method="post"
      className="keyForm"
      onSubmit={async (e) => {
        e.preventDefault();
        wait(true);
        fail("");
        try {
          await login(new FormData(e.currentTarget));
        } catch (err) {
          fail((err as Error).message);
        } finally {
          wait(false);
        }
      }}
    >
      {error && <p role="alert">{error}</p>}
      {mode &&
        (challenge ? (
          <>
            {challenge.qr && (
              <>
                <p>
                  Scan once in your authenticator app, then enter its six-digit
                  code.
                </p>
                <img
                  width={220}
                  src={challenge.qr}
                  alt="Authenticator setup QR code"
                />
              </>
            )}
            <label>
              Authenticator code
              <input
                required
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                name="code"
                autoComplete="one-time-code"
              />
            </label>
          </>
        ) : (
          <>
            {mode === "mfa" && (
              <label>
                Staff email
                <input
                  required
                  type="email"
                  autoComplete="username"
                  name="email"
                />
              </label>
            )}
            <label>
              {mode === "mfa" ? "Password" : "Administrator key"}
              <input
                type="password"
                autoComplete="current-password"
                name="key"
                required
              />
            </label>
          </>
        ))}
      <button className="primary" disabled={busy || !mode}>
        <LockKeyhole size={17} /> {busy ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function Recovery({
  member,
  reload,
}: {
  member: boolean;
  reload: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [msg, say] = useState("");
  if (process.env.NEXT_PUBLIC_DIRECT_AUTH === "1") return null;
  async function run(form: FormData) {
    setBusy(true);
    say("");
    try {
      if (member) {
        const { code } = await api("user", fields({ action: "backup" }));
        const url = URL.createObjectURL(
          new Blob([code], { type: "text/plain" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "PRIVATE-passport-recovery.txt";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        say("Keep the downloaded file private. It expires after one year.");
      } else {
        await api(
          "user",
          fields({ action: "recover", code: String(form.get("code")) }),
        );
        await reload();
        say("Passport restored on this device.");
      }
    } catch (err) {
      say((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="recovery">
      <summary>
        {member
          ? "Keep access on another device"
          : "Already have a passport? Restore it"}
      </summary>
      <p>
        {member
          ? "Anyone with the recovery code can read your private messages and delete your passport. Save it in a password manager. Never post it with your fan card."
          : "Open your private recovery file and paste the code. Drafts and bookmarks stay on the device where you saved them."}
      </p>
      <form
        method="post"
        onSubmit={(e) => {
          e.preventDefault();
          run(new FormData(e.currentTarget));
        }}
      >
        {!member && (
          <label>
            Recovery code
            <input
              name="code"
              type="password"
              autoComplete="off"
              required
              maxLength={245}
            />
          </label>
        )}
        <button className="chip" disabled={busy}>
          {member ? (
            <>
              <Download size={16} />
              Download private code
            </>
          ) : (
            "Restore passport"
          )}
        </button>
      </form>
      {msg && <p role="status">{msg}</p>}
    </details>
  );
}
