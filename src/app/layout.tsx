import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/components/JsonLd";
import { OfflineNotice } from "@/components/OfflineNotice";
import { AppMenuDialog } from "@/components/AppMenu";
import { TopBar, TabBar } from "@/components/Navigation";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { LAYOUT, SiteFooter } from "@/lib/content/layout";
import { organizationLd, websiteLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";
import "./globals.css";

export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  authors: [{ name: SITE.organization, url: SITE.osb.site }],
  creator: SITE.organization,
  publisher: SITE.organization,
  category: "government",
  title: {
    default: LAYOUT.title,
    template: `%s · ${SITE.name}`,
  },
  description: LAYOUT.description,
  openGraph: { locale: "pt_BR", type: "website", siteName: SITE.name },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: LAYOUT.shortName, statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e0a" },
  ],
};

const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem("asv-theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;var c=document.createElement("meta");c.name="theme-color";c.dataset.themeManual="1";c.content=t==="dark"?"#0b0e0a":"#f6f7f3";document.head.appendChild(c);}}catch(e){void e;}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <a className="skip" href="#conteudo">
          {LAYOUT.skip}
        </a>
        <header className="topbar">
          <TopBar />
        </header>
        <main id="conteudo" className="page" tabIndex={-1}>
          <OfflineNotice />
          {children}
        </main>
        <RegisterServiceWorker />
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <SiteFooter />
        <TabBar />
        <AppMenuDialog />
      </body>
    </html>
  );
}
