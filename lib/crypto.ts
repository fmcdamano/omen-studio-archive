import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

/**
 * AES-256-GCM encrypt for Google OAuth token storage.
 * GOOGLE_ENCRYPTION_KEY must be a 64-character hex string (32 bytes).
 */
export function encrypt(plaintext: string): string {
  const keyHex = process.env.GOOGLE_ENCRYPTION_KEY;
  if (!keyHex || keyHex.length !== 64) {
    throw new Error("GOOGLE_ENCRYPTION_KEY must be a 64-character hex string (openssl rand -hex 32)");
  }
  const keyBuf = Buffer.from(keyHex, "hex");
  if (keyBuf.length !== 32) {
    throw new Error("GOOGLE_ENCRYPTION_KEY decodes to invalid length");
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyBuf, iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

export function decrypt(ciphertext: string): string {
  const keyHex = process.env.GOOGLE_ENCRYPTION_KEY;
  if (!keyHex || keyHex.length !== 64) {
    throw new Error("GOOGLE_ENCRYPTION_KEY must be a 64-character hex string");
  }
  const keyBuf = Buffer.from(keyHex, "hex");
  const parts = ciphertext.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid ciphertext format");
  }
  const iv = Buffer.from(parts[0], "hex");
  const tag = Buffer.from(parts[1], "hex");
  const enc = Buffer.from(parts[2], "hex");
  const decipher = createDecipheriv("aes-256-gcm", keyBuf, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
}
