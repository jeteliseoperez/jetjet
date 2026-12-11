import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}

function namedKey(variable: string, legacy: string) {
  const raw = Deno.env.get(variable);
  if (raw) {
    try {
      const values = JSON.parse(raw);
      if (values.default) return String(values.default);
      const first = Object.values(values).find((value) => typeof value === "string" && value.length > 0);
      if (first) return String(first);
    } catch {
      console.error("Could not parse Supabase key map:", variable);
    }
  }
  return Deno.env.get(legacy) || "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  let stage = "configuration";
  try {
    const url = Deno.env.get("SUPABASE_URL") || "";
    const publishableKey = namedKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
    const secretKey = namedKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !publishableKey || !secretKey) {
      console.error("Missing Supabase Edge Function configuration.", {
        hasUrl: !!url,
        hasPublishableKey: !!publishableKey,
        hasSecretKey: !!secretKey,
      });
      return reply({ error: "Supabase server keys are missing from this Edge Function. Check the Edge Function API-key configuration." }, 500);
    }

    stage = "administrator verification";
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return reply({ error: "Sign in as an administrator first." }, 401);

    const caller = createClient(url, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await caller.auth.getUser();
    if (authError || !authData.user) {
      console.error("Could not validate staff creator session:", authError?.message || "No user");
      return reply({ error: "Your session is invalid. Please sign in again." }, 401);
    }

    stage = "administrator permission check";
    const admin = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: profile, error: profileError } = await admin
      .from("profiles").select("role,is_active").eq("id", authData.user.id).single();
    if (profileError) {
      console.error("Could not read staff creator profile:", profileError.message);
      return reply({ error: "Unable to verify administrator access: " + profileError.message }, 500);
    }
    if (profile?.role !== "admin" || profile?.is_active !== true) {
      return reply({ error: "Only an active administrator can create staff accounts." }, 403);
    }

    stage = "input validation";
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const role = String(body.role ?? "");
    if (!fullName || !email || !password) return reply({ error: "Name, email, and password are required." }, 400);
    if (password.length < 8) return reply({ error: "Password must be at least 8 characters." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "Enter a valid email address." }, 400);
    if (!["sales_manager", "inventory_manager"].includes(role)) return reply({ error: "Choose Sales Manager or Inventory Manager." }, 400);

    stage = "Auth account creation";
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { full_name: fullName },
    });
    if (createError || !created.user) {
      console.error("Auth account creation failed:", createError?.message || "No user returned");
      return reply({ error: createError?.message || "Unable to create the account." }, 400);
    }

    stage = "staff role assignment";
    const { data: updated, error: updateError } = await admin.from("profiles")
      .update({ full_name: fullName, role, is_active: true })
      .eq("id", created.user.id).select("id");
    if (updateError || !updated?.length) {
      console.error("Could not assign staff role:", updateError?.message || "Profile was not updated");
      const { error: rollbackError } = await admin.auth.admin.deleteUser(created.user.id);
      if (rollbackError) console.error("Staff-account cleanup failed:", rollbackError.message);
      return reply({ error: "The account could not be assigned its staff role. No incomplete account should be kept." }, 500);
    }

    return reply({ success: true, userId: created.user.id, email, role });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Staff signup failed at", stage, message);
    return reply({ error: "Staff signup failed at " + stage + ": " + message }, 500);
  }
});
