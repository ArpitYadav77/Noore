import "server-only";
import os from "node:os";
import path from "node:path";

export const env = {
  /** Uploads, render jobs and finished videos. Keep it on a persistent disk in production. */
  dataDir: path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATA_DIR || ".data"),
  renderProvider: process.env.RENDER_PROVIDER === "lambda" ? "lambda" : "local",
  /** One browser tab needs roughly 500 MB, so scale with memory as well as CPU. */
  renderConcurrency: Number(process.env.RENDER_CONCURRENCY) || Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2), Math.floor(os.totalmem() / 2.6e9))),
  maxActivePerOwner: 3,
  maxQueue: Number(process.env.RENDER_MAX_QUEUE) || 20,
  supabase: process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY, bucket: process.env.SUPABASE_BUCKET || "invitations" } : null,
  /** Where customers pay. Both values are visible to customers. */
  upi: { id: process.env.UPI_ID || "", name: process.env.UPI_NAME || "NOORE STUDIO" },
  /** Unlocks /owner, where payments are confirmed. At least 8 characters. */
  ownerPasscode: process.env.OWNER_PASSCODE ?? "",
  mail: {
    provider: process.env.EMAIL_PROVIDER === "off" ? "off" : "auto",
    owner: process.env.OWNER_EMAIL || "",
    gmailUser: process.env.GMAIL_USER || "", gmailPassword: process.env.GMAIL_APP_PASSWORD || "",
  },
  lambda: {
    region: process.env.REMOTION_LAMBDA_REGION || "ap-south-1",
    functionName: process.env.REMOTION_LAMBDA_FUNCTION || "",
    serveUrl: process.env.REMOTION_LAMBDA_SERVE_URL || "",
  },
} as const;
