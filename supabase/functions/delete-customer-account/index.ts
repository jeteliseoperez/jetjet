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
      console.error("Missing Supabase Edge Function API-key configuration.", {
        hasUrl: !!url, hasPublishableKey: !!publishableKey, hasSecretKey: !!secretKey,
      });
      return reply({ error: "Supabase server keys are missing from this Edge Function." }, 500);
    }

    stage = "administrator verification";
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return reply({ error: "Sign in as an administrator first." }, 401);
    }

    const caller = createClient(url, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await caller.auth.getUser();
    if (authError || !authData.user) {
      return reply({ error: "Your session is invalid. Please sign in again." }, 401);
    }

    const admin = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: callerProfile, error: callerProfileError } = await admin
      .from("profiles").select("role,is_active,is_sample").eq("id", authData.user.id).single();
    if (callerProfileError || callerProfile?.role !== "admin" ||
        callerProfile.is_active !== true || callerProfile.is_sample === true) {
      return reply({ error: "Only an active administrator can permanently delete customer accounts." }, 403);
    }

    stage = "input validation";
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return reply({ error: "A valid customer account ID is required." }, 400);
    }
    const userId = String(body.userId ?? "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
      return reply({ error: "A valid customer account ID is required." }, 400);
    }
    if (userId === authData.user.id) {
      return reply({ error: "You cannot delete the administrator account currently signed in." }, 400);
    }

    stage = "customer verification";
    const { data: customer, error: customerError } = await admin
      .from("profiles").select("id,role,is_sample").eq("id", userId).maybeSingle();
    if (customerError) {
      console.error("Could not load target customer profile:", customerError.message);
      return reply({ error: "Unable to verify the customer account." }, 500);
    }
    if (!customer) return reply({ error: "This customer account no longer exists." }, 404);
    if (customer.role !== "customer" || customer.is_sample === true) {
      return reply({ error: "Only real customer accounts can be permanently deleted here. Sample, staff, and administrator accounts are protected." }, 403);
    }

    stage = "Auth account verification";
    const { data: targetAuth, error: targetAuthError } = await admin.auth.admin.getUserById(userId);
    if (targetAuthError || !targetAuth.user) {
      console.error("Target Auth user could not be found:", targetAuthError?.message || "No user returned");
      return reply({ error: "The Supabase login for this customer could not be found. No data was deleted." }, 404);
    }

    stage = "permanent account deletion";
    const { error: deleteError } = await admin.auth.admin.deleteUser(userId, false);
    if (deleteError) {
      console.error("Permanent customer deletion failed:", deleteError.message);
      const storageMessage = /storage|object|owner/i.test(deleteError.message)
        ? "The account may own files in Supabase Storage. Remove or reassign those files first, then try again."
        : "Supabase could not complete the permanent deletion. No confirmation of deletion was received.";
      return reply({ error: storageMessage }, 409);
    }

    return reply({ success: true, userId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Customer deletion failed at", stage, message);
    return reply({ error: "Customer deletion failed at " + stage + ". Please try again or contact the administrator." }, 500);
  }
});
