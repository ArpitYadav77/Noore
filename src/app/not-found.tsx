import Link from "next/link";
import { Page } from "@/components/site/chrome";

export default function NotFound() { return <Page><div className="shell py-28 text-center"><h1 className="text-[44px] text-burgundy">This page has left the mandap</h1><p className="mt-3 text-stone">The link may be old, or the invitation may have been deleted.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/templates" className="btn-primary">Browse designs</Link><Link href="/my-creations" className="btn-quiet">My creations</Link></div></div></Page>; }
