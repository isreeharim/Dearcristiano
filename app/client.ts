import type { SupabaseClient } from "@supabase/supabase-js";
let client: SupabaseClient;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
async function headers(admin: string, auth: boolean, create = false) {
  const h = new Headers({ "x-tribute": "1" });
  if (admin) h.set("x-admin", admin);
  else if (auth && url && process.env.NEXT_PUBLIC_DIRECT_AUTH === "1") {
    client ??= (await import("@supabase/supabase-js")).createClient(
      url,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
    const existing = (await client.auth.getSession()).data.session;
    if (!existing && !create) return h;
    const session =
      existing || (await client.auth.signInAnonymously()).data.session;
    if (!session) throw Error("Could not start an anonymous session.");
    h.set("Authorization", "Bearer " + session.access_token);
  }
  return h;
}
export async function api(mode: string, body?: FormData, admin = "") {
  const res = await fetch("/api?mode=" + mode, {
    headers: await headers(admin, !!body || mode === "me", !!body),
    method: body ? "POST" : "GET",
    body,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok && !data?.error)
    throw Error(
      res.status === 413
        ? "Choose a smaller file."
        : "Service unavailable. Please try again.",
    );

  if (!res.ok) throw Error(data.error || "Please try again.");
  if (client && body?.get("action") === "erase")
    await client.auth.signOut({ scope: "local" });
  return data;
}
export async function privateMedia(id: string, admin: string) {
  const res = await fetch("/api?mode=media&id=" + id, {
    headers: await headers(admin, true),
  });
  if (!res.ok) throw Error("Media unavailable");
  return URL.createObjectURL(await res.blob());
}
export function fields(data: Record<string, string>) {
  const form = new FormData();
  Object.entries(data).forEach(([k, v]) => form.set(k, v));
  return form;
}
