import type { Metadata } from "next";
import { OwnerDesk } from "@/components/owner/OwnerDesk";
import { Page } from "@/components/site/chrome";
import { isSiteOwner, ownerReady } from "@/lib/server/owner";

export const metadata: Metadata = { title: "Owner", robots: { index: false, follow: false } };
export default async function Owner() { return <Page><div className="mx-auto max-w-[900px] px-5 py-12 lg:py-16"><OwnerDesk ready={ownerReady()} signedIn={await isSiteOwner()} /></div></Page>; }
