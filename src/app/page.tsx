import Image from "next/image";
import Link from "next/link";
import { CourtyardHero } from "@/components/scene/CourtyardHero";
import { FaqList } from "@/components/site/Faq";
import { HeroShelf } from "@/components/site/HeroShelf";
import { Page, Scallops } from "@/components/site/chrome";
import { TryIt } from "@/components/site/TryIt";
import { TemplateCard } from "@/components/gallery/TemplateCard";
import { getTemplate, templates } from "@/lib/catalog";
import { PRICES, rupees } from "@/lib/pricing";

const featured = ["rajasthani-royalty", "minimal-luxury", "celestial-wedding", "garden-romance"].map((id) => getTemplate(id)!);
const steps = [
  { t: "Choose a design", d: `Browse ${templates.length} invitations. Hover to see them move, or open one on a phone screen.` },
  { t: "Add your story", d: "Names, families, functions, venue. The preview changes with every letter you type." },
  { t: "Share the video", d: "Create an MP4 with music and send it straight to the family group." },
];
const reasons = [
  { t: "Twenty different worlds, not twenty colours", d: "Palace doors that open, a peacock that unfurls, a tuxedo that parts. Each design has its own artwork, lettering and movement." },
  { t: "It understands Indian weddings", d: "Haldi to reception, both sets of parents, grandparents’ blessings and an opening invocation all have a proper place." },
  { t: "Long names fit", d: "Venkatanarasimharajuvaripeta or Om, the lettering resizes and wraps so nothing spills over the edge." },
  { t: "What you see is the video", d: "The preview and the final film are drawn by the same code, frame for frame. No surprises after you export." },
];
const samples = [
  { q: "My nani watched it four times and then asked who the director was.", n: "Sample guest", r: "Royal Maharaja" },
  { q: "We changed the sangeet venue the night before sending. It took two minutes.", n: "Sample couple", r: "Garden Romance" },
  { q: "Both families wanted their names first. We made two versions.", n: "Sample couple", r: "Floral Elegance" },
];

export default function Home() {
  return (
    <Page>
      <CourtyardHero />
      <section className="overflow-hidden pt-16 lg:pt-24">
        <div className="shell pb-10 text-center"><h2 className="mx-auto max-w-[20ch] text-[36px] leading-tight text-burgundy sm:text-[48px]">{templates.length} invitations, each a small film</h2><p className="mx-auto mt-4 max-w-[52ch] text-[18px] text-stone">Your names, your functions and your music, ready to send to the family group.</p></div>
        <HeroShelf />
      </section>
      <section className="on-dark bg-burgundy text-ivory">
        <div className="shell grid items-center gap-8 py-14 md:grid-cols-[auto_1fr_auto] md:gap-14 lg:py-16">
          <p className="font-display text-[92px] leading-none text-[#ecca80] lg:text-[120px]">{rupees(PRICES.lifetime)}</p>
          <div><h2 className="text-[32px] leading-tight sm:text-[40px]">Every design, for life</h2><p className="mt-3 max-w-[52ch] text-[18px] text-ivory/85">Pay once by UPI and download as many invitations as you like, in all {templates.length} designs. No subscription.</p></div>
          <Link href="/checkout?plan=pass" className="btn-gold justify-self-start">Get the lifetime pass</Link>
        </div>
      </section>
      <Scallops />
      <section className="shell grid items-center gap-12 py-20 md:grid-cols-2 lg:gap-24 lg:py-28">
        <div className="relative mx-auto h-[430px] w-full max-w-[480px] sm:h-[560px]" aria-hidden>
          <Image src="/previews/biodata-neel.webp" alt="" width={620} height={877} sizes="280px" className="absolute right-0 top-0 h-auto w-[56%] rotate-[4deg] rounded-md shadow-card" />
          <Image src="/previews/biodata-shahi.webp" alt="" width={620} height={877} sizes="320px" className="absolute bottom-0 left-0 h-auto w-[64%] -rotate-[3deg] rounded-md shadow-lift" />
        </div>
        <div><h2 className="text-[38px] leading-[1.120] text-burgundy sm:text-[48px]">Still looking for the match? Start with a free biodata.</h2><p className="mt-5 max-w-[50ch] text-[18px] text-stone">Fill in the details, in English or Hindi, and download a PDF ready for WhatsApp. There is no watermark, and what you type never leaves your browser.</p><Link href="/biodata" className="btn-primary mt-8">Make a biodata</Link></div>
      </section>
      <TryIt />
      <section className="bg-cream py-20 lg:py-24">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="text-[36px] leading-tight text-burgundy sm:text-[44px]">A few lovely places to start</h2><Link href="/templates" className="link py-2">See all {templates.length} designs</Link></div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-7 lg:grid-cols-4">{featured.map((t) => <TemplateCard key={t.id} template={t} />)}</div>
        </div>
      </section>
      <section id="how-it-works" className="on-dark scroll-mt-[72px] bg-burgundy text-ivory">
        <div className="shell py-16 lg:py-20">
          <h2 className="text-[36px] leading-tight sm:text-[44px]">Three steps, one evening on the sofa</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0">{steps.map((s, i) => <li key={s.t} className="md:border-l md:border-gold/40 md:px-8 md:first:border-0 md:first:pl-0"><span className="font-display text-[64px] leading-none text-gold" aria-hidden>{i + 1}</span><h3 className="mt-3 text-[26px]">{s.t}</h3><p className="mt-2 text-ivory/80">{s.d}</p></li>)}</ol>
        </div>
      </section>
      <Scallops />
      <section className="shell grid gap-12 py-20 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-20 lg:py-28">
        <div className="relative mx-auto h-[480px] w-full max-w-[420px] sm:h-[600px]" aria-hidden>
          <Image src="/previews/vintage-romance-couple.jpg" alt="" width={540} height={960} sizes="260px" className="absolute left-0 top-0 w-[58%] rounded-[10px] shadow-card" />
          <Image src="/previews/destination-dreams-venue.jpg" alt="" width={540} height={960} sizes="260px" className="absolute bottom-0 right-0 w-[58%] rounded-[10px] shadow-lift" />
        </div>
        <div className="self-center"><h2 className="text-[36px] leading-tight text-burgundy sm:text-[44px]">Made with the care of a printed card</h2><dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">{reasons.map((r) => <div key={r.t}><dt className="font-display text-[22px] leading-snug text-burgundy">{r.t}</dt><dd className="mt-2 text-stone [overflow-wrap:anywhere]">{r.d}</dd></div>)}</dl></div>
      </section>
      <section className="border-y border-sand py-16 lg:py-20">
        <div className="shell">
          <h2 className="text-[32px] text-burgundy sm:text-[38px]">What couples could say</h2>
          <p className="mt-2 text-stone">Sample content. These quotes are placeholders until real customers share theirs.</p>
          <div className="mt-9 grid gap-8 md:grid-cols-3">{samples.map((s) => <figure key={s.q} className="flex flex-col rounded-xl bg-cream p-7"><blockquote className="font-display text-[22px] leading-snug text-charcoal">“{s.q}”</blockquote><figcaption className="mt-auto pt-6 text-[16px] text-stone">{s.n}, {s.r}</figcaption></figure>)}</div>
        </div>
      </section>
      <section className="shell grid gap-10 py-20 lg:grid-cols-[1fr_1.700fr] lg:py-24">
        <div><h2 className="text-[36px] leading-tight text-burgundy sm:text-[44px]">Before you begin</h2><p className="mt-4 text-stone">Something else on your mind? <Link href="/contact" className="link">Write to us</Link> or <Link href="/faq" className="link">read every answer</Link>.</p></div>
        <FaqList limit={5} />
      </section>
      <section className="shell pb-20 text-center lg:pb-24"><h2 className="mx-auto max-w-[20ch] text-[38px] leading-tight text-burgundy sm:text-[52px]">The guest list is long. The invitation is quick.</h2><Link href="/templates" className="btn-primary mt-8">Choose your design</Link></section>
    </Page>
  );
}
