import crypto from "crypto";

/**
 * Resolves and validates the dedicated 256-bit AES encryption key from SHOPIFY_ENCRYPTION_KEY.
 * Strictly forbids fallbacks to service-role keys or default passphrases.
 * Fails safely with clear validation errors.
 */
export function getDedicatedEncryptionKey(): Buffer {
  const rawKey = process.env.SHOPIFY_ENCRYPTION_KEY;

  if (!rawKey || typeof rawKey !== "string" || !rawKey.trim()) {
    throw new Error(
      "SHOPIFY_ENCRYPTION_KEY is required but not configured. Set a valid 256-bit encryption key (64 hex characters or 32 bytes) in your environment."
    );
  }

  const trimmed = rawKey.trim();

  // Format 1: 64-character hexadecimal string (32 bytes)
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }

  // Format 2: Base64 string resolving to 32 bytes
  try {
    const base64Buf = Buffer.from(trimmed, "base64");
    if (base64Buf.length === 32 && base64Buf.toString("base64") === trimmed) {
      return base64Buf;
    }
  } catch {
    // ignore
  }

  // Format 3: Exactly 32 bytes in UTF-8
  const utf8Buf = Buffer.from(trimmed, "utf8");
  if (utf8Buf.length === 32) {
    return utf8Buf;
  }

  throw new Error(
    "Invalid SHOPIFY_ENCRYPTION_KEY length or format. Expected a 256-bit key (64 hex characters, 44 base64 characters, or exactly 32 bytes)."
  );
}

export interface EncryptedPayload {
  iv: string;
  ciphertext: string;
  tag: string;
  version: number;
}

/**
 * Encrypts a plaintext secret using AES-256-GCM.
 * Produces an authenticated JSON string containing IV, ciphertext, and tag.
 */
export function encryptSecret(plaintext: string): string {
  if (!plaintext) {
    throw new Error("Cannot encrypt empty plaintext");
  }

  const key = getDedicatedEncryptionKey();
  const iv = crypto.randomBytes(12); // Standard 96-bit IV for AES-GCM
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  const payload: EncryptedPayload = {
    iv: iv.toString("hex"),
    ciphertext: encrypted.toString("hex"),
    tag: tag.toString("hex"),
    version: 1,
  };

  return JSON.stringify(payload);
}

/**
 * Decrypts an authenticated AES-256-GCM payload.
 * Validates integrity via the auth tag and throws if tampered.
 */
export function decryptSecret(payloadString: string): string {
  if (!payloadString) {
    throw new Error("Cannot decrypt empty payload");
  }

  let payload: EncryptedPayload;
  try {
    payload = JSON.parse(payloadString);
  } catch {
    throw new Error("Malformed encrypted secret payload");
  }

  if (!payload.iv || !payload.ciphertext || !payload.tag) {
    throw new Error("Incomplete encrypted secret payload");
  }

  const key = getDedicatedEncryptionKey();
  const iv = Buffer.from(payload.iv, "hex");
  const ciphertext = Buffer.from(payload.ciphertext, "hex");
  const tag = Buffer.from(payload.tag, "hex");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString("utf8");
}

/**
 * Computes an HMAC-SHA256 hex digest for a string and secret.
 */
export function signShopifyHmac(data: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(data, "utf8").digest("hex");
}

/**
 * Timing-safe verification of a Shopify HMAC string.
 */
export function verifyShopifyHmac(data: string, hmac: string, secret: string): boolean {
  if (!data || !hmac || !secret) return false;
  try {
    const computed = signShopifyHmac(data, secret);
    const computedBuf = Buffer.from(computed, "utf8");
    const hmacBuf = Buffer.from(hmac, "utf8");

    if (computedBuf.length !== hmacBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(computedBuf, hmacBuf);
  } catch {
    return false;
  }
}

/**
 * Computes base64 HMAC for Shopify webhook verification.
 */
export function verifyShopifyWebhookHmac(rawBody: string | Buffer, headerHmac: string, secret: string): boolean {
  if (!rawBody || !headerHmac || !secret) return false;
  try {
    const computed = crypto.createHmac("sha256", secret).update(rawBody).digest("base64");
    const computedBuf = Buffer.from(computed, "utf8");
    const headerBuf = Buffer.from(headerHmac, "utf8");

    if (computedBuf.length !== headerBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(computedBuf, headerBuf);
  } catch {
    return false;
  }
}
