"use client";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { brand } from "@/lib/brand";
import { nav } from "@/lib/site";

export function Logo() {
  return <Link href="/" aria-label={`${brand.studio}, home`} className="flex shrink-0 items-center gap-3"><Image src="/brand/mark-wine.webp" alt="" width={1015} height={516} unoptimized className="h-7 w-auto sm:h-8" /><Image src="/brand/word-wine.webp" alt="" width={1820} height={599} unoptimized priority className="h-8 w-auto sm:h-9" /></Link>;
}
export function SiteHeader() {
  const [open, setOpen] = useState(false); const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); document.body.style.overflow = "hidden"; addEventListener("keydown", k); return () => { document.body.style.overflow = ""; removeEventListener("keydown", k); }; }, [open]);
  return (
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-ivory/95">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-burgundy focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-7">{nav.map((n) => <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} className="whitespace-nowrap py-2 text-[16px] text-charcoal/80 decoration-gold underline-offset-8 hover:text-burgundy aria-[current=page]:text-burgundy aria-[current=page]:underline">{n.label}</Link>)}</nav>
        <Link href="/templates" className="btn-primary hidden min-h-11 xl:inline-flex">Explore Invitations</Link>
        <button type="button" className="-mr-2 grid size-12 place-items-center text-burgundy lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-[72px] flex h-[calc(100dvh-72px)] flex-col gap-1 overflow-auto bg-ivory px-5 py-6 lg:hidden">{nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-sand py-4 font-display text-[26px] text-burgundy">{n.label}</Link>)}<Link href="/templates" className="btn-primary mt-6">Explore Invitations</Link></nav>}
    </header>
  );
}
/** The scalloped awning edge that marks the change between ivory and burgundy. */
export function Scallops({ className = "text-burgundy", up }: { className?: string; up?: boolean }) {
  return <div aria-hidden className={`h-[14px] w-full ${className}`} style={{ backgroundImage: "none", WebkitMask: "radial-gradient(circle at 50% 0, #000 13.500px, transparent 14px) 50% 0 / 28px 14px repeat-x", mask: "radial-gradient(circle at 50% 0, #000 13.500px, transparent 14px) 50% 0 / 28px 14px repeat-x", background: "currentColor", transform: up ? "scaleY(-1)" : undefined }} />;
}
export function SiteFooter() {
  return (
    <footer className="on-dark mt-auto">
      <Scallops up className="text-burgundy-deep" />
      <div className="bg-burgundy-deep text-ivory/80">
        <div className="shell grid gap-10 py-14 md:grid-cols-[1.600fr_1fr_1fr]">
          <div><Link href="/" className="inline-block"><Image src="/brand/full-gold.webp" alt={brand.studio} width={1820} height={1086} unoptimized className="h-auto w-[210px]" /></Link><p className="mt-5 max-w-sm">{brand.tagline} Made for Indian families, and for the relatives who will forward it within the minute.</p></div>
          <nav aria-label="Footer"><ul className="space-y-1.5">{nav.map((n) => <li key={n.href}><Link className="inline-block py-1 hover:text-gold" href={n.href}>{n.label}</Link></li>)}</ul></nav>
          <div><p>Questions about an invitation?</p><Link className="mt-1 inline-block py-1 text-gold hover:underline" href="/contact">Write to us</Link></div>
        </div>
        <div className="shell border-t border-ivory/15 py-6 text-[15px]">© {new Date().getFullYear()} {brand.studio}. All artwork and music on this site is original.</div>
      </div>
    </footer>
  );
}
export function Page({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh flex-col"><SiteHeader /><main id="main" className="flex-1">{children}</main><SiteFooter /></div>;
}
