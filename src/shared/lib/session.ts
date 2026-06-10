import { cookies } from "next/headers";
import type { AdminSession } from "@/features/auth/types";

const COOKIE_NAME = "admin_session";
const COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours

function getSecret(): ArrayBuffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(secret).buffer as ArrayBuffer;
}

async function getSigningKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    getSecret(),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(str: string): ArrayBuffer {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer as ArrayBuffer;
}

async function sign(payload: string): Promise<string> {
  const key = await getSigningKey();
  const data = new TextEncoder().encode(payload).buffer as ArrayBuffer;
  const signature = await crypto.subtle.sign("HMAC", key, data);
  return `${toBase64Url(data)}.${toBase64Url(signature)}`;
}

async function verify(token: string): Promise<string | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  try {
    const key = await getSigningKey();
    const data = fromBase64Url(parts[0]);
    const signature = fromBase64Url(parts[1]);
    const valid = await crypto.subtle.verify("HMAC", key, signature, data);
    if (!valid) return null;
    return new TextDecoder().decode(data);
  } catch {
    return null;
  }
}

export async function createSession(session: AdminSession): Promise<void> {
  const payload = JSON.stringify({
    ...session,
    exp: Date.now() + COOKIE_MAX_AGE * 1000,
  });
  const token = await sign(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
}

export async function getSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verify(token);
  if (!payload) return null;

  try {
    const data = JSON.parse(payload);
    if (data.exp < Date.now()) return null;
    return { userId: data.userId, email: data.email, role: data.role };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Verify a session token string without accessing cookies.
 * Used by middleware where `cookies()` from next/headers is not available.
 */
export async function verifySessionToken(
  token: string,
): Promise<AdminSession | null> {
  const payload = await verify(token);
  if (!payload) return null;

  try {
    const data = JSON.parse(payload);
    if (data.exp < Date.now()) return null;
    return { userId: data.userId, email: data.email, role: data.role };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
