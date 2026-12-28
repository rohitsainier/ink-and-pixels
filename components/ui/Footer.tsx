import { nav, site } from "@/content/site";
import { services } from "@/content/services";
import { TLink } from "@/components/motion/Transition";

export function Footer() {
  const links = [...site.social, ...site.portfolio];
  return (
    <footer className="relative overflow-clip bg-void pb-10 pt-24 md:pb-14">
      <div className="wrap grid gap-x-8 gap-y-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="t-title max-w-[14ch]">Bring us the idea you keep putting off.</p>
          <a href={`mailto:${site.email}`} className="t-lead mt-6 inline-block"><span className="link">{site.email}</span></a>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          <FooterList title="Studio" items={nav.map((n) => ({ label: n.label, href: n.id === "home" ? "/" : `/#${n.id}` }))} />
          <FooterList title="Services" items={services.map((s) => ({ label: s.short, href: `/services/${s.slug}` }))} />
          {links.length > 0 && (
            <div><p className="text-paper/55">Elsewhere</p><ul className="mt-3">{links.map((l) => <li key={l.href}><a className="inline-block py-1.5" href={l.href} target="_blank" rel="noreferrer"><span className="link">{l.label}</span></a></li>)}</ul></div>
          )}
        </nav>
      </div>
      <p aria-hidden className="wrap mt-20 select-none whitespace-nowrap text-[13.6vw] font-bold leading-[0.8] tracking-[-0.06em] text-haze [font-stretch:125%] 3xl:text-[15.3rem]">{site.name}</p>
      <p className="wrap t-data mt-8 text-paper/55">© {new Date().getFullYear()} {site.name}. 3D scenes on this site are rendered in-house.</p>
    </footer>
  );
}
function FooterList({ title, items }: { title: string; items: { label: string; href: string }[] }) {
  return <div><p className="text-paper/55">{title}</p><ul className="mt-3">{items.map((l) => <li key={l.href}><TLink className="inline-block py-1.5" href={l.href}><span className="link">{l.label}</span></TLink></li>)}</ul></div>;
}
