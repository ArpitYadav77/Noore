import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { getRenderStatus } from "@/lib/render/service";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getRenderStatus((await params).id); if (job?.status !== "completed" || job.access?.state !== "paid") return { title: "Invitation", robots: { index: false } };
  return { title: `${job.title}: you are invited`, description: "Open to watch the wedding invitation.", robots: { index: false }, openGraph: { title: `${job.title}: you are invited`, images: [{ url: `/previews/${job.templateId}-opening.jpg`, width: 540, height: 960 }] } };
}
/** The page guests see when they open a shared link. */
export default async function SharedInvitation({ params }: Props) {
  const job = await getRenderStatus((await params).id); if (job?.status !== "completed" || !job.media || job.access?.state !== "paid") notFound();
  return <main className="on-dark flex min-h-dvh flex-col items-center justify-center bg-burgundy-deep px-4 py-5 text-ivory"><h1 className="mb-4 text-center text-[24px]">{job.title}</h1><video src={job.media.url} poster={`/previews/${job.templateId}-opening.jpg`} controls playsInline className="aspect-[9/16] max-h-[calc(100dvh-150px)] max-w-full rounded-lg shadow-2xl" /><p className="mt-4 text-[15px] text-ivory/70">Made with <Link className="text-gold underline underline-offset-4" href="/">{brand.name}</Link></p></main>;
}
