import Link from "next/link";
import { displayHost } from "../format";
import { SITE } from "../site";

export const LAYOUT = {
  title: `${SITE.name} · Vereadores de ${SITE.city}`,
  description: `${SITE.motto} Um projeto do ${SITE.organization}; não é o site oficial da Câmara.`,
  shortName: "Vereadores",
  skip: "Pular para o conteúdo",
} as const;

const FOOTER_LINKS = [
  { href: "/como-funciona", label: "Como funciona" },
  { href: "/metodologia", label: "Metodologia" },
  { href: "/dados", label: "Dados abertos" },
  { href: "/lacunas", label: "O que não dá para saber" },
  { href: "/correcoes", label: "Correções" },
  { href: "/sobre", label: "Sobre" },
  { href: "/privacidade", label: "Privacidade" },
  { href: "/termos", label: "Termos de uso" },
] as const;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page">
        <div className="institution">
          <a className="logo-osb" href={SITE.osb.site} aria-label={`${SITE.organization} (site do Observatório)`}>
            <img src="/marca/logo-osb.png" alt="" width={672} height={246} />
          </a>
          <div>
            <p>
              <strong>{SITE.name}</strong> é uma iniciativa do {SITE.organization}, associação civil sem fins lucrativos e apartidária.
              Não substitui o site oficial da {SITE.councilName}; os registros originais ficam em{" "}
              <a href={SITE.council.site}>{displayHost(SITE.council.site)}</a>.
            </p>
            <address>
              {SITE.legalName} · CNPJ {SITE.cnpj}
              <br />
              {SITE.address}
              <br />
              <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> · <a href={SITE.osb.instagram}>Instagram</a> ·{" "}
              <a href={SITE.osb.facebook}>Facebook</a> · <a href={SITE.osb.youtube}>YouTube</a>
            </address>
          </div>
        </div>
        <ul>
          {FOOTER_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
          <li>
            <a href={SITE.osb.donation}>Apoie o Observatório</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
