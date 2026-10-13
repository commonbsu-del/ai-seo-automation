import { NextRequest, NextResponse } from "next/server";
import { verifyShopifyWebhookHmac } from "@/lib/shopify/crypto";
import { normalizeShopifyDomain } from "@/lib/shopify/validation";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const hmacHeader = req.headers.get("x-shopify-hmac-sha256") || "";
  const topic = req.headers.get("x-shopify-topic") || "";
  const shopHeader = req.headers.get("x-shopify-shop-domain") || "";

  const shopifyClientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  if (!shopifyClientSecret) {
    return NextResponse.json({ error: "Server configuration missing" }, { status: 500 });
  }

  // 1. Read raw body for HMAC verification
  const rawBody = await req.text();
  const isValid = verifyShopifyWebhookHmac(rawBody, hmacHeader, shopifyClientSecret);

  if (!isValid) {
    return NextResponse.json({ error: "Invalid webhook HMAC signature" }, { status: 401 });
  }

  const payload = (() => {
    try {
      return JSON.parse(rawBody);
    } catch {
      return {};
    }
  })();

  const rawShop = shopHeader || payload.myshopify_domain || payload.domain;
  const shop = normalizeShopifyDomain(rawShop);

  if (!shop) {
    return NextResponse.json({ error: "Missing or invalid shop domain" }, { status: 400 });
  }

  const admin = createAdminClient();

  // 2. Handle app/uninstalled topic
  if (topic === "app/uninstalled") {
    // Find matching client integration
    const { data: intRow } = await admin
      .from("client_integrations")
      .select("id, client_id")
      .eq("provider", "shopify")
      .eq("external_account_id", shop)
      .maybeSingle();

    if (intRow) {
      // Delete stored credentials
      await admin
        .from("client_integration_credentials")
        .delete()
        .eq("client_id", intRow.client_id)
        .eq("provider", "shopify");

      // Mark integration disconnected (preserve products per retention policy)
      await admin
        .from("client_integrations")
        .update({
          status: "disconnected",
          credential_reference: null,
          last_error: "Shopify app uninstalled by merchant",
          updated_at: new Date().toISOString(),
        })
        .eq("id", intRow.id);
    }

    return NextResponse.json({ ok: true, topic, shop, action: "uninstalled_handled" });
  }

  // 3. Handle GDPR mandatory compliance webhooks
  if (topic === "customers/data_request" || topic === "customers/redact" || topic === "shop/redact") {
    // Our application stores product SEO catalog data, not personal customer data.
    return NextResponse.json({ ok: true, topic, shop, status: "acknowledged" });
  }

  return NextResponse.json({ ok: true, topic, shop, status: "received" });
}
