import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "kayfolios_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

function getSecret() {
    return process.env.ADMIN_SESSION_SECRET || "dev-fallback-secret-change-in-env";
}

function signPayload(payload) {
    return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createSessionToken() {
    const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
    const nonce = crypto.randomBytes(12).toString("hex");
    const payload = `admin.${expiresAt}.${nonce}`;
    const signature = signPayload(payload);
    return `${payload}.${signature}`;
}

export function verifySessionToken(token) {
    if (!token || typeof token !== "string") return false;
    const parts = token.split(".");
    if (parts.length !== 4) return false;

    const [role, expStr, nonce, signature] = parts;
    if (role !== "admin") return false;

    const expiresAt = Number(expStr);
    if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
        return false;
    }

    const payload = `${role}.${expStr}.${nonce}`;
    const expectedSig = signPayload(payload);

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function isValidAdminPassword(inputPassword) {
    const expected = process.env.ADMIN_PASSWORD || "";
    if (!expected || typeof inputPassword !== "string") return false;

    const a = Buffer.from(inputPassword, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length) return false;

    return crypto.timingSafeEqual(a, b);
}

export function isAdminAuthenticated() {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
}

export function getSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
    return {
        name: SESSION_COOKIE_NAME,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge,
    };
}
