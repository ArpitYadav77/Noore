import type { Metadata } from "next";
import { BiodataStudio } from "@/components/biodata/BiodataStudio";
import { Page } from "@/components/site/chrome";

export const metadata: Metadata = { title: "Free marriage biodata maker", description: "Make a marriage biodata in English or Hindi and download it as a PDF or image. Free, with no watermark and no sign up." };
export default function Biodata() { return <Page><div className="shell py-12 lg:py-16"><h1 className="max-w-[18ch] text-[42px] leading-[1.080] text-burgundy sm:text-[58px]">A marriage biodata worth forwarding</h1><p className="mt-4 max-w-[58ch] text-[18px] text-stone">Fill in what you want to share, choose a design, and download it as a PDF or an image. It is free.</p><div className="mt-10"><BiodataStudio /></div></div></Page>; }
