import { SignJWT, jwtVerify } from "jose";
import { env } from "./env";

const key = new TextEncoder().encode(env.AUTH_JWT_SECRET);

export async function signAdminToken(payload: { adminId: number; email: string }) {
  return await new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifyAdminToken(token: string) {
  const { payload } = await jwtVerify(token, key);
  return payload as unknown as { adminId: number; email: string };
}
