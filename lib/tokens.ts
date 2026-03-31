import crypto from "crypto";

export function generateSecureToken(size = 32) {
  return crypto.randomBytes(size).toString("hex");
}
