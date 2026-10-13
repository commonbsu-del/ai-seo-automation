import { NextRequest, NextResponse } from "next/server";
import { verifyShopifyHmac } from "@/lib/shopify/crypto";
import { buildHmacVerificationString, normalizeShopifyDomain } from "@/lib/shopify/validation";
import { storeShopifyCredentials } from "@/lib/shopify/token-manager";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const hmac = url.searchParams.get("hmac");
  const rawShop = url.searchParams.get("shop");
  const state = url.searchParams.get("state");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const baseUrl = appUrl.replace(/\/$/, "");

  if (!code || !hmac || !rawShop || !state) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=missing_oauth_parameters`);
  }

  const shop = normalizeShopifyDomain(rawShop);
  if (!shop) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=invalid_shop_domain`);
  }

  const shopifyClientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  const shopifyClientId = process.env.SHOPIFY_CLIENT_ID;

  if (!shopifyClientSecret || !shopifyClientId) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=server_configuration_missing`);
  }

  // 1. Verify HMAC authenticity
  const searchParamsRecord: Record<string, string> = {};
  url.searchParams.forEach((val, key) => {
    searchParamsRecord[key] = val;
  });

  const messageToVerify = buildHmacVerificationString(searchParamsRecord);
  const isHmacValid = verifyShopifyHmac(messageToVerify, hmac, shopifyClientSecret);

  if (!isHmacValid) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=invalid_hmac_signature`);
  }

  // 2. Look up state in shopify_oauth_states
  const admin = createAdminClient();
  const { data: stateRow, error: stateError } = await admin
    .from("shopify_oauth_states")
    .select("*")
    .eq("state", state)
    .maybeSingle();

  if (stateError || !stateRow) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=invalid_oauth_state`);
  }

  if (stateRow.used) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=oauth_state_already_used`);
  }

  if (new Date(stateRow.expires_at).getTime() < Date.now()) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=oauth_state_expired`);
  }

  if (stateRow.store_domain !== shop) {
    return NextResponse.redirect(`${baseUrl}/integrations?error=shop_domain_mismatch`);
  }

  // Mark state as used (replay protection)
  await admin
    .from("shopify_oauth_states")
    .update({ used: true })
    .eq("id", stateRow.id);

  // 3. Exchange authorization code for offline access token
  try {
    const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: shopifyClientId,
        client_secret: shopifyClientSecret,
        code,
      }),
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text().catch(() => "");
      return NextResponse.redirect(
        `${baseUrl}/integrations?error=code_exchange_failed&details=${encodeURIComponent(errText.slice(0, 100))}`
      );
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const expiresIn = tokenData.expires_in;
    const scopes = tokenData.scope ? tokenData.scope.split(",") : ["read_products"];

    if (!accessToken) {
      return NextResponse.redirect(`${baseUrl}/integrations?error=no_access_token_returned`);
    }

    // 4. Encrypt and persist credentials server-side
    await storeShopifyCredentials({
      clientId: stateRow.client_id,
      storeDomain: shop,
      authMode: "oauth_offline",
      accessToken,
      refreshToken,
      clientIdKey: shopifyClientId,
      clientSecret: shopifyClientSecret,
      expiresInSeconds: expiresIn,
      scopes,
    });

    // 5. Success redirect to integrations page
    return NextResponse.redirect(
      `${baseUrl}/integrations?connected=shopify&client_id=${stateRow.client_id}`
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Token exchange error";
    return NextResponse.redirect(
      `${baseUrl}/integrations?error=token_exchange_exception&details=${encodeURIComponent(msg.slice(0, 100))}`
    );
  }
}
