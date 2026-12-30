import type { Metadata } from "next";
import { ExportRoom } from "@/components/export/ExportRoom";
import { Page } from "@/components/site/chrome";

export const metadata: Metadata = { title: "Create your video", robots: { index: false } };
export default async function ExportPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <Page><ExportRoom key={id} id={id} /></Page>; }
