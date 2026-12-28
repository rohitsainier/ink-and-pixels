"use client";
import { Button } from "@/components/ui/Button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="grid min-h-svh place-items-center bg-violet px-6"><div className="text-center"><h1 className="t-display">We dropped a frame.</h1><p className="t-lead mt-5">Something failed while drawing this page.</p><Button className="mt-8" onClick={reset}>Try again</Button></div></section>;
}
