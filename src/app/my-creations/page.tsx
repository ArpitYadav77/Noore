import type { Metadata } from "next";
import Link from "next/link";
import { Creations } from "@/components/export/Creations";
import { Page } from "@/components/site/chrome";

export const metadata: Metadata = { title: "My creations", robots: { index: false } };
export default function MyCreations() { return <Page><div className="mx-auto max-w-[920px] px-5 pb-24 pt-12 lg:pt-16"><div className="mb-9 flex flex-wrap items-end justify-between gap-4"><h1 className="text-[42px] leading-tight text-burgundy sm:text-[56px]">My creations</h1><Link href="/templates" className="btn-quiet">New invitation</Link></div><Creations /></div></Page>; }
