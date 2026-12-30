import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { Page } from "@/components/site/chrome";

export const metadata: Metadata = { title: "Contact" };
export default function Contact() { return <Page><div className="shell grid gap-12 py-14 lg:grid-cols-2 lg:gap-24 lg:py-20"><div><h1 className="text-[42px] leading-tight text-burgundy sm:text-[56px]">Tell us about the wedding</h1><p className="mt-5 max-w-[48ch] text-[18px] text-stone">Stuck on something, missing a detail your family needs, or found a bug the night before the haldi? Send a note.</p><p className="mt-5 text-stone">If a video will not finish, open it from <Link className="link" href="/my-creations">My creations</Link> and choose Try again first. That fixes most of them.</p></div><ContactForm /></div></Page>; }
