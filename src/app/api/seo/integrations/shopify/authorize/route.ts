import { NextRequest, NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { normalizeShopifyDomain, generateOAuthState } from "@/lib/shopify/validation";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleAuthorize(req);
}

export async function POST(req: NextRequest) {
  return handleAuthorize(req);
}

async function handleAuthorize(req: NextRequest) {
  const requestId = `auth_${crypto.randomUUID()}`;
  try {
    const url = new URL(req.url);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

    const clientId = body.client_id || body.clientId || url.searchParams.get("client_id");
    const rawShop = body.shop || body.storeDomain || url.searchParams.get("shop");

    if (!clientId) {
      return NextResponse.json({ ok: false, error: "Missing client_id" }, { status: 400 });
    }

    if (!rawShop) {
      return NextResponse.json({ ok: false, error: "Missing shop domain" }, { status: 400 });
    }

    // 1. Enforce user authorization for this client (restricted to admin roles)
    const authResult = await requireSeoClientAccess(clientId, requestId, {
      requiredRoles: ["agency_admin", "client_admin"],
    });
    if (!authResult.ok) {
      return authResult.response;
    }

    // 2. Validate and normalize Shopify domain
    const normalizedShop = normalizeShopifyDomain(rawShop);
    if (!normalizedShop) {
      return NextResponse.json(
        { ok: false, error: "Invalid Shopify store domain. Must be in the format 'store.myshopify.com'" },
        { status: 400 }
      );
    }

    // 3. Resolve Shopify app client credentials
    const shopifyClientId = process.env.SHOPIFY_CLIENT_ID;
    if (!shopifyClientId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Shopify App Client ID is not configured on the server. Please set SHOPIFY_CLIENT_ID.",
        },
        { status: 500 }
      );
    }

    // 4. Generate cryptographically random state & store in shopify_oauth_states
    const state = generateOAuthState();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    const admin = createAdminClient();
    const { error: stateError } = await admin.from("shopify_oauth_states").insert({
      state,
      client_id: clientId,
      store_domain: normalizedShop,
      expires_at: expiresAt,
      used: false,
    });

    if (stateError) {
      return NextResponse.json(
        { ok: false, error: `Failed to initiate OAuth state: ${stateError.message}` },
        { status: 500 }
      );
    }

    // 5. Build Shopify OAuth authorization URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = `${appUrl.replace(/\/$/, "")}/api/seo/integrations/shopify/callback`;
    const scopes = "read_products";

    const authUrl = `https://${normalizedShop}/admin/oauth/authorize?client_id=${shopifyClientId}&scope=${scopes}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${state}`;

    // Return redirect URL for client navigation
    if (url.searchParams.get("redirect") === "true") {
      return NextResponse.redirect(authUrl);
    }

    return NextResponse.json({
      ok: true,
      authorize_url: authUrl,
      shop: normalizedShop,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
