import type { Metadata } from "next";
import Link from "next/link";
import { PassCode, PayPanel } from "@/components/export/PayPanel";
import { RestorePass } from "@/components/export/RestorePass";
import { Page } from "@/components/site/chrome";
import { templates } from "@/lib/catalog";
import { PRICES, rupees } from "@/lib/pricing";
import { getOwnedJob } from "@/lib/render/service";
import { getOwner } from "@/lib/server/http";
import { paidPass } from "@/lib/server/payments";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Checkout({ searchParams }: { searchParams: Promise<{ video?: string | string[] }> }) {
  const { video } = await searchParams; const owner = await getOwner(); const pass = await paidPass(owner);
  const job = typeof video === "string" ? await getOwnedJob(owner, video).catch(() => null) : null;
  const h1 = "text-[42px] leading-tight text-burgundy sm:text-[52px]"; const lead = "mt-3 max-w-[60ch] text-[18px] text-stone";
  return <Page><div className="mx-auto max-w-[860px] px-5 py-12 lg:py-16">
    {pass ? <><h1 className={h1}>Every design is open for you</h1><p className={lead}>You have lifetime access. Make as many invitations as you like and download them all.</p><PassCode code={pass.ref} /><Link href={job ? `/export/${job.projectId}` : "/templates"} className="btn-primary mt-7">{job ? "Get my video" : "Choose a design"}</Link></>
      : job?.access?.state === "paid" || job?.access?.state === "checking" ? <><h1 className={h1}>{job.access.state === "paid" ? "Your video is unlocked" : "We are checking your payment"}</h1><p className={lead}>{job.access.state === "paid" ? "There is nothing more to pay for this invitation." : "Please do not pay again. The download opens by itself once the payment is confirmed."}</p><Link href={`/export/${job.projectId}`} className="btn-primary mt-7">Go to my video</Link></>
      : <><h1 className={h1}>{job?.status === "completed" ? "Unlock your video" : "Every design, for life"}</h1><p className={lead}>Pay {rupees(PRICES.lifetime)} once. {job?.status === "completed" ? <>You can download {job.title}, and use</> : "Use"} all {templates.length} designs for any number of invitations, with nothing more to pay.</p><PayPanel projectId={job?.status === "completed" ? job.projectId : undefined} /><RestorePass /></>}
  </div></Page>;
}
