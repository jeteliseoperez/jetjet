import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Prefer Supabase's newer named API-key variables, while retaining support
// for legacy anon/service_role variables on projects that still use them.
function readApiKey(namedKeysVariable: string, legacyVariable: string): string | null {
  const namedKeysRaw = Deno.env.get(namedKeysVariable);
  if (namedKeysRaw) {
    try {
      const namedKeys = JSON.parse(namedKeysRaw) as Record<string, unknown>;
      const defaultKey = namedKeys.default;
      if (typeof defaultKey === "string" && defaultKey.length > 0) return defaultKey;
      const firstKey = Object.values(namedKeys).find(
        (value): value is string => typeof value === "string" && value.length > 0,
      );
      if (firstKey) return firstKey;
    } catch {
      console.error("Unable to parse Supabase named API-key configuration:", namedKeysVariable);
    }
  }

  const legacyKey = Deno.env.get(legacyVariable);
  return legacyKey && legacyKey.length > 0 ? legacyKey : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed." }, 405);

  let stage = "configuration";
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const publishableKey = readApiKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
    const secretKey = readApiKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !publishableKey || !secretKey) {
      console.error("Staff account function is missing required Supabase configuration.", {
        hasUrl: Boolean(url),
        hasPublishableKey: Boolean(publishableKey),
        hasSecretKey: Boolean(secretKey),
      });
      return respond({
        error: "Supabase server keys are not available to this function. Check the Edge Function API-key configuration.",
      }, 500);
    }

    stage = "administrator-authentication";
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return respond({ error: "Sign in as an administrator first." }, 401);
    }

    const callerClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await callerClient.auth.getUser();
    if (authError || !authData.user) {
      console.error("Staff account administrator authentication failed:", authError?.message ?? "No authenticated user");
      return respond({ error: "Your session is invalid. Please sign in again." }, 401);
    }

    stage = "administrator-permission-check";
    const adminClient = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: callerProfile, error: profileError } = await adminClient
      .from("profiles")
      .select("role,is_active")
      .eq("id", authData.user.id)
      .single();

    if (profileError) {
      console.error("Staff account admin profile lookup failed:", profileError.message);
      return respond({ error: "Unable to verify administrator access. Please try again." }, 500);
    }
    if (callerProfile?.role !== "admin" || callerProfile?.is_active !== true) {
      return respond({ error: "Only an active administrator can create staff accounts." }, 403);
    }

    stage = "input-validation";
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const role = String(body.role ?? "");

    if (!fullName || !email || !password) {
      return respond({ error: "Name, email, and password are required." }, 400);
    }
    if (password.length < 8) {
      return respond({ error: "Password must be at least 8 characters." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return respond({ error: "Enter a valid email address." }, 400);
    }
    if (!["sales_manager", "inventory_manager"].includes(role)) {
      return respond({ error: "Choose Sales Manager or Inventory Manager." }, 400);
    }

    stage = "create-auth-user";
    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (createError || !created.user) {
      console.error("Staff Auth user creation failed:", createError?.message ?? "No user returned");
      return respond({ error: createError?.message ?? "Unable to create the account." }, 400);
    }

    stage = "assign-staff-role";
    const { data: updatedProfiles, error: updateError } = await adminClient
      .from("profiles")
      .update({ full_name: fullName, role, is_active: true })
      .eq("id", created.user.id)
      .select("id");

    if (updateError || !updatedProfiles?.length) {
      console.error("Staff role assignment failed:", updateError?.message ?? "Profile row was not updated");
      const { error: rollbackError } = await adminClient.auth.admin.deleteUser(created.user.id);
      if (rollbackError) console.error("Could not roll back failed staff account:", rollbackError.message);
      return respond({
        error: "The login account was created but its staff role could not be saved. The system attempted to remove the incomplete account; contact the administrator if it still appears in Users.",
      }, 500);
    }

    return respond({ success: true, userId: created.user.id, email, role });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("create-staff-account failed at stage:", stage, message);
    return respond({ error: "Staff account creation failed during " + stage + ": " + message }, 500);
  }
});
