import "server-only";
import nodemailer from "nodemailer";
import { siteUrl } from "../site";
import { env } from "./env";

interface OwnerMail { subject: string; fields: Record<string, string | undefined>; replyTo?: string }
/**
 * Emails the owner. Uses Gmail when GMAIL_USER and GMAIL_APP_PASSWORD are set, otherwise the free FormSubmit relay,
 * which needs one click on its activation email. Never throws: everything is also kept on the owner page.
 */
export async function mailOwner({ subject, fields, replyTo }: OwnerMail): Promise<boolean> {
  const { provider, owner, gmailUser, gmailPassword } = env.mail;
  if (provider === "off" || !owner) return false;
  const rows = Object.entries(fields).filter((e): e is [string, string] => !!e[1]);
  const title = subject.replace(/[\r\n]+/g, " ").slice(0, 160);
  try {
    if (gmailUser && gmailPassword) {
      const transport = nodemailer.createTransport({ service: "gmail", auth: { user: gmailUser, pass: gmailPassword.replace(/\s/g, "") }, connectionTimeout: 8000, socketTimeout: 10000 });
      await transport.sendMail({ from: { name: "NOORÉ STUDIO", address: gmailUser }, to: owner, replyTo, subject: title, text: rows.map(([k, v]) => `${k}: ${v}`).join("\n\n") });
      return true;
    }
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(owner)}`, {
      method: "POST", signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json", Accept: "application/json", Origin: siteUrl, Referer: `${siteUrl}/contact` },
      body: JSON.stringify({ ...Object.fromEntries(rows), _subject: title, _template: "table", _captcha: "false", ...(replyTo ? { _replyto: replyTo } : {}) }),
    });
    const body = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
    if (res.ok && String(body?.success) === "true") return true;
    console.error("Owner email was not sent:", res.status, body?.message ?? "");
  } catch (e) { console.error("Owner email was not sent:", e instanceof Error ? e.message : e); }
  return false;
}
