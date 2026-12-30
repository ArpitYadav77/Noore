import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Page } from "@/components/site/chrome";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "About", description: `Why ${brand.name} exists and how its invitations are made.` };
export default function About() {
  return (
    <Page>
      <article className="shell grid gap-12 py-14 lg:grid-cols-[1.200fr_1fr] lg:gap-20 lg:py-20">
        <div>
          <h1 className="text-[42px] leading-[1.100] text-burgundy sm:text-[58px]">The first thing your guests will see of your wedding</h1>
          <div className="mt-8 max-w-[62ch] space-y-5 text-[18px] text-stone">
            <p>A wedding card used to arrive by hand, with a box of sweets and a conversation. Now it arrives on WhatsApp, usually between a good-morning flower and a cricket score. We think it can still feel like an occasion.</p>
            <p>{brand.studio} makes animated invitations that a family can put together on their own, without hiring a designer or waiting for revisions. You choose a design, type your details, and watch the film take shape as you go.</p>
          </div>
          <h2 className="mt-12 text-[30px] text-burgundy">How the designs are made</h2>
          <div className="mt-4 max-w-[62ch] space-y-5 text-[18px] text-stone">
            <p>Every palace, petal and peacock here is drawn in code by us, inspired by jharokha windows, pietra dura inlay, bandhani, art-deco Mumbai and temple architecture. Nothing is taken from stock libraries or other people’s cards.</p>
            <p>The music is original too, built around ragas and simple melodies. The lettering uses open-licensed typefaces, including several designed in India for Devanagari.</p>
          </div>
          <Link href="/templates" className="btn-primary mt-10">See the designs</Link>
        </div>
        <div className="grid grid-cols-2 content-start gap-4">{["mughal-heritage-couple", "bohemian-bliss-venue", "traditional-sanskar-opening", "celestial-wedding-venue"].map((n, i) => <Image key={n} src={`/previews/${n}.jpg`} alt="" width={540} height={960} sizes="(min-width: 1024px) 260px, 45vw" className={`h-auto w-full rounded-[10px] shadow-card ${i % 2 ? "translate-y-10" : ""}`} />)}</div>
      </article>
    </Page>
  );
}
