import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplateCard } from "@/components/gallery/TemplateCard";
import { TemplateHero } from "@/components/gallery/TemplateHero";
import { Page } from "@/components/site/chrome";
import { getTemplate, relatedTemplates, templateIds } from "@/lib/catalog";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => templateIds.map((id) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTemplate((await params).id); if (!t) return {};
  return { title: `${t.name} wedding invitation`, description: t.description, openGraph: { images: [{ url: `/previews/${t.id}-couple.jpg`, width: 540, height: 960 }] } };
}
export default async function TemplatePage({ params }: Props) {
  const t = getTemplate((await params).id); if (!t) notFound();
  return <Page><div className="shell py-10 lg:py-14"><TemplateHero id={t.id} /><section className="pt-20"><h2 className="text-[34px] text-burgundy sm:text-[40px]">In a similar spirit</h2><div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-7 lg:grid-cols-4">{relatedTemplates(t).map((r) => <TemplateCard key={r.id} template={r} />)}</div></section></div></Page>;
}
