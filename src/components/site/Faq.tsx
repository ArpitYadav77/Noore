import { Plus } from "lucide-react";
import { faqs } from "@/lib/site";

export function FaqList({ limit }: { limit?: number }) {
  return <div className="border-t border-sand">{faqs.slice(0, limit).map((f) => <details key={f.q} className="group border-b border-sand"><summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 font-display text-[21px] leading-snug text-burgundy [&::-webkit-details-marker]:hidden">{f.q}<Plus className="shrink-0 text-bronze transition-transform duration-200 group-open:rotate-45" size={22} /></summary><p className="max-w-[65ch] pb-6 text-stone">{f.a}</p></details>)}</div>;
}
