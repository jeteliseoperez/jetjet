import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const firstNames = ["Alex", "Jamie", "Morgan", "Taylor", "Jordan", "Casey", "Riley", "Avery", "Cameron", "Drew", "Sam", "Reese", "Parker", "Skyler", "Quinn", "Robin", "Blake", "Hayden", "Rowan", "Emerson", "Kai", "Sage", "Finley", "Dakota", "Charlie", "Jules", "Milan", "Remy", "Noah", "Mia"];
const lastNames = ["Santos", "Reyes", "Dela Cruz", "Garcia", "Mendoza", "Ramos", "Flores", "Castillo", "Rivera", "Aquino", "Villanueva", "Bautista", "Gonzales", "Fernandez", "Lopez", "Perez", "Torres", "Cruz", "Navarro", "Diaz"];
const streets = ["Rizal Street", "Mabini Avenue", "Lacson Street", "Burgos Street", "Bonifacio Drive", "Lopez Jaena Street", "Araneta Avenue", "La Salle Avenue"];
const phone = () => "09" + String(Math.floor(100000000 + Math.random() * 900000000)).slice(0, 9);
const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
const money = (value: number) => Math.round(value * 100) / 100;
const dateAtNoon = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day, 4)).toISOString();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return new Response(JSON.stringify({ error: "Sign in as an administrator first." }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) return new Response(JSON.stringify({ error: "Your session could not be verified." }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: caller, error: callerError } = await admin.from("profiles").select("role,is_active,is_sample").eq("id", userData.user.id).single();
  if (callerError || caller?.role !== "admin" || caller?.is_active !== true || caller?.is_sample === true) {
    return new Response(JSON.stringify({ error: "Only an active administrator can generate historical sample data." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const { count: sampleCount, error: existingError } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("is_sample", true);
  if (existingError) return new Response(JSON.stringify({ error: existingError.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if ((sampleCount || 0) > 0) {
    return new Response(JSON.stringify({ alreadySeeded: true, message: "Historical sample data already exists." }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const createdAuthIds: string[] = [];
  try {
    const { data: productRows, error: productError } = await admin
      .from("products")
      .select("id,name,price,product_variants(label,price,weight_grams,is_active)")
      .eq("status", "active")
      .eq("is_archived", false);
    if (productError) throw productError;
    const products = (productRows || []).map((product: any) => ({
      id: product.id,
      name: product.name,
      variants: (product.product_variants || []).filter((variant: any) => variant.is_active).map((variant: any) => ({
        label: variant.label,
        price: Number(variant.price),
        weight_grams: variant.weight_grams === null ? null : Number(variant.weight_grams),
      })),
      fallbackPrice: Number(product.price || 0),
    })).filter((product: any) => product.variants.length || product.fallbackPrice > 0);
    if (!products.length) throw new Error("No active products are available to build sample orders.");

    const customerCount = 30;
    const customers: any[] = [];
    for (let i = 0; i < customerCount; i++) {
      const fullName = `${pick(firstNames)} ${pick(lastNames)}`;
      const emailName = fullName.toLowerCase().replace(/[^a-z0-9]/g, "");
      const email = `${emailName}${String(i + 1).padStart(2, "0")}@example.com`;
      const password = `Smpl!${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}a9`;
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: false,
        user_metadata: { full_name: fullName, is_sample: true },
      });
      if (createError || !created.user) throw createError || new Error("Unable to create a sample authentication account.");
      createdAuthIds.push(created.user.id);
      const earliestRegistration = Date.UTC(2023, 0, 1, 4);
      const registrationDate = new Date(earliestRegistration + Math.floor(Math.random() * (Date.now() - earliestRegistration)));
      const customer = {
        id: created.user.id,
        full_name: fullName,
        email,
        phone: phone(),
        address: `${Math.floor(1 + Math.random() * 180)} ${pick(streets)}, Bacolod City, Negros Occidental`,
        role: "customer",
        is_active: false,
        is_sample: true,
        created_at: registrationDate.toISOString(),
      };
      const { error: profileError } = await admin.from("profiles").upsert(customer, { onConflict: "id" });
      if (profileError) throw profileError;
      customers.push(customer);
    }

    const orderRows: any[] = [];
    const itemRowsByOrderNumber = new Map<string, any[]>();
    const current = new Date();
    let sequence = 0;
    for (let year = 2023; year <= current.getUTCFullYear(); year++) {
      const lastMonth = year === current.getUTCFullYear() ? current.getUTCMonth() : 11;
      for (let month = 0; month <= lastMonth; month++) {
        for (let n = 0; n < 6; n++) {
          sequence++;
          const maxDay = year === current.getUTCFullYear() && month === current.getUTCMonth() ? current.getUTCDate() : 28;
          const day = 1 + Math.floor(Math.random() * Math.max(1, maxDay));
          const orderDate = new Date(dateAtNoon(year, month, day));
          const eligibleCustomers = customers.filter(customer => new Date(customer.created_at) <= orderDate);
          const customer = pick(eligibleCustomers.length ? eligibleCustomers : [customers[0]]);
          const orderNumber = `SMP-${year}${String(month + 1).padStart(2, "0")}-${String(n + 1).padStart(2, "0")}-${String(sequence).padStart(3, "0")}`;
          const itemCount = 1 + Math.floor(Math.random() * 3);
          const used = new Set<string>();
          const items: any[] = [];
          for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
            let product = pick(products);
            let tries = 0;
            while (used.has(product.id) && tries++ < 10) product = pick(products);
            used.add(product.id);
            const variant = product.variants.length ? pick(product.variants) : { label: "Standard pack", price: product.fallbackPrice, weight_grams: null };
            const quantity = 1 + Math.floor(Math.random() * 5);
            items.push({
              product_id: product.id,
              product_name: product.name,
              unit_price: money(variant.price),
              quantity,
              variant_label: variant.label,
              weight_grams: variant.weight_grams,
              variant_id: null,
            });
          }
          const subtotal = money(items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0));
          const shippingFee = subtotal >= 500 ? 0 : 60;
          orderRows.push({
            order_number: orderNumber,
            customer_id: customer.id,
            status: "completed",
            subtotal,
            shipping_fee: shippingFee,
            total: money(subtotal + shippingFee),
            payment_method: "Sample only",
            delivery_address: customer.address,
            contact_number: customer.phone,
            notes: "Historical sample order. Not a real purchase or payment.",
            created_at: orderDate.toISOString(),
            is_sample: true,
          });
          itemRowsByOrderNumber.set(orderNumber, items);
        }
      }
    }

    const { data: insertedOrders, error: orderError } = await admin.from("orders").insert(orderRows).select("id,order_number");
    if (orderError) throw orderError;
    const itemRows = (insertedOrders || []).flatMap((order: any) =>
      (itemRowsByOrderNumber.get(order.order_number) || []).map((item: any) => ({ ...item, order_id: order.id }))
    );
    const { error: itemsError } = await admin.from("order_items").insert(itemRows);
    if (itemsError) throw itemsError;

    return new Response(JSON.stringify({
      alreadySeeded: false,
      sampleCustomers: customers.length,
      sampleOrders: insertedOrders?.length || 0,
      sampleOrderItems: itemRows.length,
      years: [2023, current.getUTCFullYear()],
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    await admin.from("orders").delete().eq("is_sample", true);
    if (createdAuthIds.length) {
      await admin.from("profiles").delete().in("id", createdAuthIds);
      for (const id of createdAuthIds) {
        await admin.auth.admin.deleteUser(id);
      }
    }
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Historical sample data could not be generated." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});