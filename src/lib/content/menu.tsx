import type { IconName } from "@/components/Icon";
import type { ThemeMode } from "../theme";

type MenuLink = { href: string; label: string; icon: IconName };

export const MENU = {
  more: "Mais",
  open: "Menu",
  close: "Fechar menu",
  appearance: "Aparência",
  themeGroup: "Tema visual",
  explore: "Explorar",
  transparency: "Transparência e metodologia",
  appActions: "Ações do aplicativo",
  app: "Aplicativo",
  installNow: "Instalar aplicativo agora",
  addToHome: "Adicionar à tela inicial",
  share: "Compartilhar esta página",
  installed: "Aplicativo instalado na tela inicial.",
  installStarted: "Instalação iniciada pelo navegador.",
  copied: "Endereço copiado para a área de transferência.",
  copyManually: "Copie o endereço diretamente da barra do navegador.",
  themeSystem: (dark: boolean) => `Seguindo o aparelho (atualmente ${dark ? "escuro" : "claro"}).`,
  themeLight: "Tema claro mantido neste navegador.",
  themeDark: "Tema escuro mantido neste navegador.",
} as const;

export const MENU_EXPLORE: readonly MenuLink[] = [
  { href: "/comparar", label: "Comparar vereadores", icon: "compare" },
  { href: "/normas", label: "Leis e normas", icon: "law" },
  { href: "/proposicoes", label: "Todas as proposições", icon: "doc" },
];

export const MENU_INSTITUTIONAL: readonly MenuLink[] = [
  { href: "/como-funciona", label: "Como funciona a Câmara", icon: "info" },
  { href: "/metodologia", label: "Metodologia e limites", icon: "doc" },
  { href: "/lacunas", label: "O que não dá para saber", icon: "info" },
  { href: "/dados", label: "Dados abertos (CSV e JSON)", icon: "install" },
  { href: "/correcoes", label: "Comunicar erro ou revisão", icon: "request" },
  { href: "/sobre", label: "Sobre o Observatório", icon: "people" },
  { href: "/privacidade", label: "Política de privacidade", icon: "law" },
  { href: "/termos", label: "Termos de uso", icon: "doc" },
];

export const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string; icon: IconName }> = [
  { value: "system", label: "Automático", icon: "system" },
  { value: "light", label: "Claro", icon: "sun" },
  { value: "dark", label: "Escuro", icon: "moon" },
];

export function InstallHelp() {
  return (
    <p className="sheet-note">
      <strong>No Android (Chrome ou Edge):</strong> toque no menu do navegador e escolha <em>Instalar aplicativo</em>.{" "}
      <strong>No iPhone (Safari):</strong> toque em <em>Compartilhar</em> e depois em <em>Adicionar à Tela de Início</em>.
    </p>
  );
}

export const NAVIGATION = {
  main: "Principal",
  shortcuts: "Atalhos",
  back: "Voltar",
  compare: "Comparar",
  laws: "Leis",
} as const;

export const NAV_TABS: ReadonlyArray<{ href: string; label: string; icon: IconName; prefixes: readonly string[] }> = [
  { href: "/", label: "Início", icon: "start", prefixes: [] },
  { href: "/vereadores", label: "Vereadores", icon: "people", prefixes: ["/vereadores", "/comparar"] },
  { href: "/bairros", label: "Bairros", icon: "map", prefixes: ["/bairros"] },
  { href: "/buscar", label: "Buscar", icon: "search", prefixes: ["/buscar", "/proposicoes", "/normas"] },
];

export const ROUTE_TITLES: ReadonlyArray<{ prefix: string; title: string; fallback: string }> = [
  { prefix: "/vereadores/", title: "Perfil parlamentar", fallback: "/vereadores" },
  { prefix: "/vereadores", title: "Vereadores", fallback: "/" },
  { prefix: "/comparar", title: "Comparar", fallback: "/vereadores" },
  { prefix: "/bairros/", title: "Bairro", fallback: "/bairros" },
  { prefix: "/bairros", title: "Bairros", fallback: "/" },
  { prefix: "/proposicoes", title: "Proposições", fallback: "/" },
  { prefix: "/normas", title: "Leis e normas", fallback: "/" },
  { prefix: "/buscar", title: "Buscar", fallback: "/" },
  { prefix: "/como-funciona", title: "Como funciona", fallback: "/" },
  { prefix: "/metodologia", title: "Metodologia", fallback: "/" },
  { prefix: "/dados", title: "Dados abertos", fallback: "/" },
  { prefix: "/correcoes", title: "Correções", fallback: "/" },
  { prefix: "/sobre", title: "Sobre", fallback: "/" },
  { prefix: "/privacidade", title: "Privacidade", fallback: "/" },
  { prefix: "/termos", title: "Termos de uso", fallback: "/" },
];
