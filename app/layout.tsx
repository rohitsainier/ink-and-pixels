import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { Cursor } from "@/components/motion/Cursor";
import { TransitionProvider } from "@/components/motion/Transition";
import { FilmEdge } from "@/components/ui/FilmEdge";
import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";
import { services } from "@/content/services";
import { site } from "@/content/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description, url: "/", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${site.name}: Imagination has no limits. Neither do we.` }] },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/og.jpg"] },
};
export const viewport: Viewport = { themeColor: "#08090d", colorScheme: "dark" };

const jsonLd = {
  "@context": "https://schema.org", "@type": "ProfessionalService", name: site.name, url: site.url, email: site.email, description: site.description,
  image: `${site.url}/og.jpg`, sameAs: site.social.map((s) => s.href),
  makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.body } })),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <a href="#main" className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-paper px-5 py-3 font-semibold text-void focus:translate-y-0">Skip to content</a>
        <TransitionProvider>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <FilmEdge />
        </TransitionProvider>
        <Cursor />
        <div aria-hidden className="grain" />
      </body>
    </html>
  );
}
