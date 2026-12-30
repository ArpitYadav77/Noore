"use client";
import { Check, Download, Link2, LoaderCircle, MessageCircle } from "lucide-react";
import { useRef, useState } from "react";
import { downloadUrl, publicLink } from "@/lib/render-client";
import type { RenderJob } from "@/lib/types";

/** Only rendered for completed jobs, so a download button can never appear before the file exists. */
export function ShareActions({ job, message }: { job: RenderJob; message: string }) {
  const [copied, setCopied] = useState(false); const [busy, setBusy] = useState(false); const [note, setNote] = useState(""); const file = useRef<File | null>(null); const link = publicLink(job);
  async function whatsapp() {
    setNote("");
    const touch = matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.canShare === "function") {
      try { // Phones can hand the actual video to WhatsApp.
        if (!file.current) { setBusy(true); const res = await fetch(job.media!.url); if (!res.ok) throw new Error(); file.current = new File([await res.blob()], "wedding-invitation.mp4", { type: "video/mp4" }); }
        setBusy(false);
        if (navigator.canShare({ files: [file.current] })) { await navigator.share({ files: [file.current], text: message }); return; }
      } catch (e) { setBusy(false); if (e instanceof DOMException && e.name === "AbortError") return; if (e instanceof DOMException && e.name === "NotAllowedError") { setNote("The video is ready to send. Tap WhatsApp once more."); return; } }
    }
    open(`https://wa.me/?text=${encodeURIComponent(link ? `${message}\n${link}` : message)}`, "_blank", "noopener");
    if (!link) setNote("WhatsApp has opened with your message. Attach the downloaded video to it before sending.");
  }
  return <div>
    <div className="flex flex-wrap gap-3"><a href={downloadUrl(job)} download className="btn-primary"><Download size={18} /> Download video</a><button type="button" onClick={() => void whatsapp()} disabled={busy} className="btn bg-[#1f6b45] text-white hover:bg-[#185637]">{busy ? <LoaderCircle size={18} className="animate-spin" /> : <MessageCircle size={18} />} WhatsApp</button>
      {link && <button type="button" className="btn-quiet" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { setNote(link); } }}>{copied ? <Check size={18} /> : <Link2 size={18} />} {copied ? "Link copied" : "Copy link"}</button>}</div>
    {note && <p role="status" className="mt-3 break-words text-[16px] text-stone">{note}</p>}
    {!link && <p className="mt-3 text-[15px] text-stone">A shareable link will appear here once the site is hosted online. For now, send the video file itself.</p>}
  </div>;
}
