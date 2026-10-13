import { getValidShopifyToken } from "./token-manager";

const SHOPIFY_ADMIN_API_VERSION = "2025-01";

export const PRODUCTS_SEO_QUERY = `
query getProductsSeo($first: Int!, $after: String) {
  products(first: $first, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      cursor
      node {
        id
        title
        descriptionHtml
        handle
        onlineStoreUrl
        updatedAt
        seo {
          title
          description
        }
      }
    }
  }
}
`;

export const PRODUCT_SEO_BY_ID_QUERY = `
query getProductSeoById($id: ID!) {
  product(id: $id) {
    id
    title
    seo {
      title
      description
    }
  }
}
`;

export interface SingleProductSeoResponse {
  data: {
    product: {
      id: string;
      title: string;
      seo: {
        title: string | null;
        description: string | null;
      } | null;
    } | null;
  };
}

export interface ShopifyGraphQLOptions {
  query: string;
  variables?: Record<string, unknown>;
  maxRetries?: number;
}

/**
 * Executes an authorized GraphQL query against a client's connected Shopify store.
 * Resolves access token dynamically via token manager.
 * Implements exponential backoff on HTTP 429 rate limits.
 */
export async function executeShopifyGraphQL<T = unknown>(
  clientId: string,
  options: ShopifyGraphQLOptions
): Promise<T> {
  const { token, storeDomain } = await getValidShopifyToken(clientId);
  const endpoint = `https://${storeDomain}/admin/api/${SHOPIFY_ADMIN_API_VERSION}/graphql.json`;

  const maxRetries = options.maxRetries ?? 3;
  let attempt = 0;

  while (attempt <= maxRetries) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": token,
        },
        body: JSON.stringify({
          query: options.query,
          variables: options.variables,
        }),
      });

      if (response.status === 429) {
        attempt++;
        if (attempt > maxRetries) {
          throw new Error("Shopify API rate limit exceeded (HTTP 429). Retries exhausted.");
        }
        const retryAfterHeader = response.headers.get("Retry-After");
        const delayMs = retryAfterHeader ? parseFloat(retryAfterHeader) * 1000 : Math.pow(2, attempt) * 500;
        await new Promise((res) => setTimeout(res, delayMs));
        continue;
      }

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(`Shopify API error (HTTP ${response.status}): ${errorText.slice(0, 300)}`);
      }

      const json = await response.json();
      if (json.errors && json.errors.length > 0) {
        const firstError = json.errors[0]?.message || "GraphQL error";
        throw new Error(`Shopify GraphQL execution error: ${firstError}`);
      }

      return json.data as T;
    } catch (err: unknown) {
      if (attempt >= maxRetries) {
        throw err;
      }
      attempt++;
      await new Promise((res) => setTimeout(res, Math.pow(2, attempt) * 300));
    }
  }

  throw new Error("Shopify GraphQL execution failed after retries");
}

/**
 * Fetches SEO metadata for a single product by ID, returning a payload matching n8n's Merge Product SEO1 format.
 */
export async function fetchProductSeoById(
  clientId: string,
  rawProductId: string
): Promise<SingleProductSeoResponse> {
  const cleanedId = String(rawProductId).trim();
  if (!cleanedId) {
    throw new Error("Missing or empty shopify_product_id");
  }

  const globalId = cleanedId.startsWith("gid://shopify/Product/")
    ? cleanedId
    : `gid://shopify/Product/${cleanedId}`;

  const result = await executeShopifyGraphQL<{
    product: {
      id: string;
      title: string;
      seo: {
        title: string | null;
        description: string | null;
      } | null;
    } | null;
  }>(clientId, {
    query: PRODUCT_SEO_BY_ID_QUERY,
    variables: { id: globalId },
  });

  return {
    data: {
      product: result.product || null,
    },
  };
}

