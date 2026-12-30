import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/site/Faq";
import { Page } from "@/components/site/chrome";

export const metadata: Metadata = { title: "Questions and answers" };
export default function Faq() { return <Page><div className="mx-auto max-w-[820px] px-5 py-14 lg:py-20"><h1 className="text-[42px] leading-tight text-burgundy sm:text-[56px]">Questions, answered plainly</h1><div className="mt-10"><FaqList /></div><p className="mt-10 text-stone">Did we miss yours? <Link className="link" href="/contact">Write to us</Link>.</p></div></Page>; }
