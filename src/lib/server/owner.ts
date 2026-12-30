import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "./env";
import { HttpError } from "./http";

/** Sign-in for the owner page: one passcode from OWNER_PASSCODE, then a signed cookie for a week. */
const COOKIE = "noore_owner"; const WEEK = 7 * 24 * 3600;
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const sign = (exp: string) => createHmac("sha256", env.ownerPasscode).update(`owner:${exp}`).digest("hex");

export const ownerReady = () => env.ownerPasscode.length >= 8;
export async function isSiteOwner(): Promise<boolean> {
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return ownerReady() && !!mac && Number(exp) > Date.now() / 1000 && same(mac, sign(exp));
}
export async function requireSiteOwner() { if (!(await isSiteOwner())) throw new HttpError(401, "Please sign in again."); }
export async function signInOwner(passcode: string) {
  if (!ownerReady() || !same(passcode, env.ownerPasscode)) throw new HttpError(401, "That passcode is not right.");
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1", path: "/", maxAge: WEEK });
}
export async function signOutOwner() { (await cookies()).delete(COOKIE); }
