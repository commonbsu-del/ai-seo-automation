import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { executeShopifyGraphQL, PRODUCTS_SEO_QUERY, fetchProductSeoById } from "@/lib/shopify/client";

export const dynamic = "force-dynamic";

/**
 * Internal protected Shopify API service bridge for background workflows (SEO-91 / SEO-04A).
 * Authenticated via internal secret.
 * Executes allowlisted SEO queries without exposing merchant access tokens or secrets to n8n.
 */
export async function POST(req: NextRequest) {
  const requestId = `shpf_${crypto.randomUUID()}`;

  // 1. Verify internal service-to-service authorization safely
  const authHeader = req.headers.get("authorization") || "";
  const internalSecretHeader = req.headers.get("x-internal-secret") || "";

  const expectedSecret = process.env.INTERNAL_API_SECRET || process.env.SEO_UI_GATEWAY_SECRET;
  const providedSecret = authHeader.replace(/^Bearer\s+/i, "") || internalSecretHeader;

  let isAuthorized = false;
  if (expectedSecret && providedSecret) {
    const expBuf = Buffer.from(expectedSecret, "utf-8");
    const provBuf = Buffer.from(providedSecret, "utf-8");
    if (expBuf.length === provBuf.length && crypto.timingSafeEqual(expBuf, provBuf)) {
      isAuthorized = true;
    }
  }

  if (!isAuthorized) {
    return NextResponse.json(
      { ok: false, request_id: requestId, error: "Unauthorized: Invalid or missing internal service secret" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const clientId = body.client_id || body.clientId;
    const operation = body.operation || "getProductsSeo";

    if (!clientId) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: "Missing client_id" },
        { status: 400 }
      );
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(String(clientId).trim())) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: "Invalid client_id format. Must be a valid UUID." },
        { status: 400 }
      );
    }

    // Operation A: Single product SEO metadata (n8n SEO-04A / Merge Product SEO1 compatible)
    if (operation === "getProductSeoById") {
      const rawProductId = body.shopify_product_id || body.productId || body.id;
      if (!rawProductId) {
        return NextResponse.json(
          { ok: false, request_id: requestId, error: "Missing shopify_product_id for getProductSeoById operation" },
          { status: 400 }
        );
      }

      const singleResult = await fetchProductSeoById(clientId, String(rawProductId));
      return NextResponse.json(singleResult);
    }

    if (operation !== "getProductsSeo") {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: `Unsupported operation: ${operation}. Allowlisted: getProductSeoById, getProductsSeo` },
        { status: 400 }
      );
    }

    const limit = Math.min(Math.max(Number(body.limit) || 50, 1), 250);
    const cursor = body.cursor || null;

    // 2. Execute allowlisted GraphQL query via token manager
    const data = await executeShopifyGraphQL<{
      products: {
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
        edges: Array<{
          cursor: string;
          node: {
            id: string;
            title: string;
            descriptionHtml: string;
            handle: string;
            onlineStoreUrl: string | null;
            updatedAt: string;
            seo: { title: string | null; description: string | null } | null;
          };
        }>;
      };
    }>(clientId, {
      query: PRODUCTS_SEO_QUERY,
      variables: { first: limit, after: cursor },
    });

    const products = data.products.edges.map((e) => ({
      id: e.node.id,
      title: e.node.title,
      description: e.node.descriptionHtml,
      handle: e.node.handle,
      online_store_url: e.node.onlineStoreUrl,
      updated_at: e.node.updatedAt,
      seo_title: e.node.seo?.title || null,
      seo_description: e.node.seo?.description || null,
    }));

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      client_id: clientId,
      count: products.length,
      has_next_page: data.products.pageInfo.hasNextPage,
      end_cursor: data.products.pageInfo.endCursor,
      products,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Shopify Query Error";
    return NextResponse.json(
      { ok: false, request_id: requestId, error: msg },
      { status: 500 }
    );
  }
}
