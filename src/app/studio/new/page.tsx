import type { Metadata } from "next";
import { Suspense } from "react";
import { NewProject } from "@/components/studio/NewProject";

export const metadata: Metadata = { title: "New invitation", robots: { index: false } };
export default function New() { return <Suspense><NewProject /></Suspense>; }
