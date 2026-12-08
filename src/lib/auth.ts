import { createClient } from "@/lib/supabase/server";

export type AccountRole = "user" | "institution" | "admin";

export async function getAccount() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase
    .from("profiles").select("id, display_name, role, avatar_url").eq("id", user.id).maybeSingle();
  return { supabase, user, profile };
}

export async function requireRole(allowed: AccountRole[]) {
  const account = await getAccount();
  if (!account.user) return { ...account, error: "Please sign in." as string | null };
  if (!account.profile || !allowed.includes(account.profile.role as AccountRole)) {
    return { ...account, error: "You do not have permission to view this page." as string | null };
  }
  return { ...account, error: null as string | null };
}
