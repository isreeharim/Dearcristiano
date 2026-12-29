import { createHash, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function staff(credential: string) {
  if (!credential) return null;
  const key = process.env.ADMIN_SECRET;
  // Shared keys are reserved for local tests and protected previews.
  if (
    process.env.VERCEL_ENV !== "production" &&
    !process.env.MODERATOR_IDS &&
    !process.env.PUBLISHER_IDS &&
    key &&
    key.length >= 32 &&
    timingSafeEqual(Buffer.from(hash(key)), Buffer.from(hash(credential)))
  )
    return { id: "preview", publish: true };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anon || !credential.startsWith("mfa.")) return null;
  const jwt = credential.slice(4);
  const auth = createClient(url, anon, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }).auth;
  // Supabase verifies the token and account before any claims are trusted.
  const {
    data: { user },
    error,
  } = await auth.getUser(jwt);
  if (error || !user || user.is_anonymous) return null;
  const claims = JSON.parse(
    Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"),
  );
  if (
    claims.aal !== "aal2" ||
    claims.sub !== user.id ||
    claims.role !== "authenticated"
  )
    return null;
  const permits = (list?: string) =>
    list
      ?.split(",")
      .map((x) => x.trim())
      .includes(user.id) === true;
  const publish = permits(process.env.PUBLISHER_IDS);
  if (!publish && !permits(process.env.MODERATOR_IDS)) return null;
  return { id: user.id, publish };
}
