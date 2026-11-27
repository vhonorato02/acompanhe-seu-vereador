import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { AppMenuDialog } from "@/components/AppMenu";
import { TopBar, TabBar } from "@/components/Navigation";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { organizationLd, websiteLd } from "@/lib/seo/jsonld";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  authors: [{ name: SITE.organization, url: SITE.osb.site }],
  creator: SITE.organization,
  publisher: SITE.organization,
  category: "government",
  title: {
    default: `${SITE.name} · Vereadores de ${SITE.city}`,
    template: `%s · ${SITE.name}`,
  },
  description: `${SITE.motto} Um projeto do ${SITE.organization}; não é o site oficial da Câmara.`,
  openGraph: { locale: "pt_BR", type: "website", siteName: SITE.name },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Vereadores", statusBarStyle: "default" },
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
          Pular para o conteúdo
        </a>
        <header className="topbar">
          <TopBar />
        </header>
        <main id="conteudo" className="page" tabIndex={-1}>
          {children}
        </main>
        <RegisterServiceWorker />
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <footer className="site-footer">
          <div className="page">
            <div className="institution">
              <a className="logo-osb" href={SITE.osb.site} aria-label={`${SITE.organization} (site do Observatório)`}>
                <img src="/marca/logo-osb.png" alt="" width={672} height={246} />
              </a>
              <div>
                <p>
                  <strong>{SITE.name}</strong> é uma iniciativa do {SITE.organization}, associação civil sem fins lucrativos e apartidária.
                  Não substitui o site oficial da Câmara Municipal; os registros originais ficam em{" "}
                  <a href="https://www.pindamonhangaba.sp.leg.br">pindamonhangaba.sp.leg.br</a>.
                </p>
                <address>
                  {SITE.legalName} · CNPJ {SITE.cnpj}
                  <br />
                  {SITE.address}
                  <br />
                  <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> ·{" "}
                  <a href={SITE.osb.instagram}>Instagram</a> · <a href={SITE.osb.facebook}>Facebook</a> ·{" "}
                  <a href={SITE.osb.youtube}>YouTube</a>
                </address>
              </div>
            </div>
            <ul>
              <li><Link href="/como-funciona">Como funciona</Link></li>
              <li><Link href="/metodologia">Metodologia</Link></li>
              <li><Link href="/dados">Dados abertos</Link></li>
              <li><Link href="/correcoes">Correções</Link></li>
              <li><Link href="/sobre">Sobre</Link></li>
              <li><Link href="/privacidade">Privacidade</Link></li>
              <li><Link href="/termos">Termos de uso</Link></li>
              <li><a href={SITE.osb.donation}>Apoie o Observatório</a></li>
            </ul>
          </div>
        </footer>
        <TabBar />
        <AppMenuDialog />
      </body>
    </html>
  );
}
