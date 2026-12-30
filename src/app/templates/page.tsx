import type { Metadata } from "next";
import { Suspense } from "react";
import { Gallery } from "@/components/gallery/Gallery";
import { Page } from "@/components/site/chrome";

export const metadata: Metadata = { title: "Wedding invitation designs", description: "Twenty original animated Indian wedding invitations: royal, floral, traditional, minimal, modern, destination, cinematic and spiritual." };
export default function TemplatesPage() {
  return <Page><div className="shell pb-24 pt-12 lg:pt-16"><h1 className="text-[42px] leading-tight text-burgundy sm:text-[56px]">Find the one that feels like you</h1><p className="mt-3 max-w-[60ch] text-[18px] text-stone">Every design is animated, drawn from scratch and fully editable.</p><div className="mt-9"><Suspense fallback={<div className="h-[80vh]" />}><Gallery /></Suspense></div></div></Page>;
}
