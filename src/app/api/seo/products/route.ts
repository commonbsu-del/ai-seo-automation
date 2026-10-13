import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientProducts, getClientProductDetail, type ProductFilterOptions } from "@/lib/data/products";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/products
 * Reads client-scoped products and persisted SEO-12 findings directly from Supabase.
 * Strictly reads Supabase. NEVER invokes n8n or triggers external APIs.
 */
export async function GET(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;
  const url = new URL(request.url);
  const clientId = url.searchParams.get("clientId") || url.searchParams.get("client_id");
  const productId = url.searchParams.get("productId") || url.searchParams.get("product_id") || url.searchParams.get("id");

  if (!clientId) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "missing_client_id",
          message: "clientId parameter is required.",
        },
      },
      { status: 400 }
    );
  }

  // Authorize user and client isolation
  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  // If productId is requested, return single product detail
  if (productId) {
    try {
      const product = await getClientProductDetail(authResult.data.client.id, productId);
      if (!product) {
        return NextResponse.json(
          {
            ok: false,
            request_id: requestId,
            error: {
              code: "product_not_found",
              message: "Product not found or not accessible.",
            },
          },
          { status: 404 }
        );
      }
      return NextResponse.json(
        {
          ok: true,
          request_id: requestId,
          client_id: authResult.data.client.id,
          data: product,
        },
        { status: 200 }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load product detail";
      return NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "product_query_failed",
            message,
          },
        },
        { status: 500 }
      );
    }
  }

  // List products with pagination and filters
  const options: ProductFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    status: url.searchParams.get("status") || undefined,
    category: url.searchParams.get("category") || undefined,
    vendor: url.searchParams.get("vendor") || undefined,
    sortBy: (url.searchParams.get("sortBy") as ProductFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as ProductFilterOptions["sortOrder"]) || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "20", 10)),
  };

  try {
    const result = await getClientProducts(authResult.data.client.id, options);
    return NextResponse.json(
      {
        ok: true,
        request_id: requestId,
        client_id: authResult.data.client.id,
        data: result.data,
        kpis: result.kpis,
        pagination: result.pagination,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load products";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "products_query_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}
