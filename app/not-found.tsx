import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <section className="relative grid min-h-svh items-end overflow-clip bg-violet pb-24 pt-32">
      <Image src="/media/drop.png" alt="" width={560} height={720} className="absolute right-[6vw] top-[12svh] h-[64svh] w-auto rotate-[24deg] max-md:h-[44svh]" />
      <div className="wrap relative"><h1 className="t-mega max-w-[10ch]">This one never got made.</h1><p className="t-lead mt-6 max-w-[34ch]">The page you were looking for is not here. The work is.</p><div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/#work">See the work</ButtonLink><ButtonLink href="/" kind="ghost">Go home</ButtonLink></div></div>
    </section>
  );
}
