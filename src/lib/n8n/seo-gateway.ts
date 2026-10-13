import "server-only";
import http from "node:http";
import https from "node:https";

export type SeoGatewayAction =
  | "manager"
  | "research_keywords"
  | "refresh_rankings"
  | "audit_product"
  | "analyze_competitor"
  | "generate_report";

export interface CallSeoGatewayParams<T = Record<string, unknown>> {
  action: SeoGatewayAction;
  clientId: string;
  requestId: string;
  payload: T;
}

export interface SeoGatewayResponse<R = unknown> {
  ok: boolean;
  request_id: string;
  action: SeoGatewayAction;
  client_id: string;
  status: number;
  data?: R;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

interface PostJsonResult {
  statusCode: number;
  body: string;
}

/**
 * Internal helper to send JSON POST requests using native Node.js HTTP/HTTPS transport.
 * Avoids Node fetch / Undici header normalization issues with n8n/ngrok.
 */
function postJsonToGateway({
  urlStr,
  secret,
  body,
  timeoutMs,
}: {
  urlStr: string;
  secret: string;
  body: string;
  timeoutMs: number;
}): Promise<PostJsonResult> {
  return new Promise((resolve, reject) => {
    let url: URL;
    try {
      url = new URL(urlStr);
    } catch (err) {
      return reject(err);
    }

    const transport = url.protocol === "http:" ? http : https;
    const bodyLength = Buffer.byteLength(body, "utf8");

    const req = transport.request(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "x-seo-gateway-secret": secret,
          "Content-Length": bodyLength,
        },
        timeout: timeoutMs,
      },
      (res) => {
        let responseBody = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          responseBody += chunk;
        });
        res.on("end", () => {
          resolve({
            statusCode: res.statusCode || 500,
            body: responseBody,
          });
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("GATEWAY_TIMEOUT"));
    });

    req.on("error", (err) => {
      reject(err);
    });

    req.write(body);
    req.end();
  });
}

/**
 * Secure server-side client to invoke the Phase 5 n8n SEO-UI Gateway.
 * Uses native Node http/https transport instead of fetch to ensure header compatibility.
 * The browser NEVER directly communicates with n8n or sees n8n secrets/workflow IDs.
 */
export async function callSeoGateway<T = Record<string, unknown>, R = unknown>({
  action,
  clientId,
  requestId,
  payload,
}: CallSeoGatewayParams<T>): Promise<SeoGatewayResponse<R>> {
  const gatewayUrl = process.env.SEO_UI_GATEWAY_URL;
  const gatewaySecret = process.env.SEO_UI_GATEWAY_SECRET;
  const timeoutMs = parseInt(process.env.SEO_UI_GATEWAY_TIMEOUT_MS || "60000", 10);

  // Validate configuration safely without logging secrets
  if (!gatewayUrl || !gatewaySecret) {
    console.error("[SEO Gateway] Missing required configuration", {
      has_url: Boolean(gatewayUrl),
      has_secret: Boolean(gatewaySecret),
    });
    return {
      ok: false,
      request_id: requestId,
      action,
      client_id: clientId,
      status: 502,
      error: {
        code: "seo_gateway_unavailable",
        message: "The SEO service is temporarily unavailable.",
      },
    };
  }

  const outboundBody = JSON.stringify({
    action,
    client_id: clientId,
    request_id: requestId,
    payload,
  });

  try {
    const { statusCode, body: responseText } = await postJsonToGateway({
      urlStr: gatewayUrl,
      secret: gatewaySecret,
      body: outboundBody,
      timeoutMs,
    });

    // Safe diagnostic log — NEVER log secrets or credentials
    console.log("[SEO Gateway Response]", {
      request_id: requestId,
      action,
      client_id: clientId,
      http_status: statusCode,
    });

    if (statusCode < 200 || statusCode >= 300) {
      // If n8n returns 403 or non-2xx status (e.g. gateway secret mismatch or upstream error),
      // normalize safely so we never expose "Authorization data is wrong!" or internal details
      return {
        ok: false,
        request_id: requestId,
        action,
        client_id: clientId,
        status: 502,
        error: {
          code: "seo_gateway_unavailable",
          message: "The SEO service is temporarily unavailable.",
        },
      };
    }

    let responseData: Record<string, unknown> | null = null;
    try {
      const parsed = JSON.parse(responseText);
      if (typeof parsed === "object" && parsed !== null) {
        responseData = parsed as Record<string, unknown>;
      }
    } catch {
      return {
        ok: false,
        request_id: requestId,
        action,
        client_id: clientId,
        status: 502,
        error: {
          code: "seo_gateway_unavailable",
          message: "The SEO service is temporarily unavailable.",
        },
      };
    }

    // If the n8n gateway returned an inner failure payload
    if (responseData && responseData.ok === false) {
      const errorObj = responseData.error as Record<string, unknown> | string | undefined;
      const errCode =
        typeof errorObj === "object" && typeof errorObj?.code === "string"
          ? errorObj.code
          : "workflow_error";
      const safeMsg =
        typeof errorObj === "string"
          ? errorObj
          : typeof errorObj === "object" && typeof errorObj?.message === "string"
          ? errorObj.message
          : "An error occurred while processing the SEO request.";

      return {
        ok: false,
        request_id: requestId,
        action,
        client_id: clientId,
        status: typeof responseData.http_status === "number" ? responseData.http_status : 400,
        error: {
          code: errCode,
          message: safeMsg,
        },
      };
    }

    // Return safe normalized version without exposing internal n8n nodes, IDs, or secrets
    const extractedData =
      responseData?.data !== undefined ? responseData.data : responseData;

    return {
      ok: true,
      request_id: requestId,
      action,
      client_id: clientId,
      status: 200,
      data: extractedData as R,
    };
  } catch (err: unknown) {
    const isTimeout =
      (err instanceof Error && err.message === "GATEWAY_TIMEOUT") ||
      (err instanceof Error && err.name === "TimeoutError");

    if (isTimeout) {
      console.error("[SEO Gateway Timeout]", {
        request_id: requestId,
        action,
        client_id: clientId,
      });
      return {
        ok: false,
        request_id: requestId,
        action,
        client_id: clientId,
        status: 504,
        error: {
          code: "seo_gateway_timeout",
          message: "The SEO gateway request timed out.",
        },
      };
    }

    console.error("[SEO Gateway Exception]", {
      request_id: requestId,
      action,
      client_id: clientId,
      error: err instanceof Error ? err.message : "Unknown error",
    });

    return {
      ok: false,
      request_id: requestId,
      action,
      client_id: clientId,
      status: 502,
      error: {
        code: "seo_gateway_unavailable",
        message: "The SEO service is temporarily unavailable.",
      },
    };
  }
}
