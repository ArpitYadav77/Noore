"use client";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return <div className="grid min-h-dvh place-items-center px-5 text-center"><div><h1 className="text-[40px] text-burgundy">Something went wrong</h1><p className="mt-3 text-stone">Your saved invitations are safe. Try loading this page again.</p><button type="button" onClick={reset} className="btn-primary mt-7">Try again</button></div></div>;
}
