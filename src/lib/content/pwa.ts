import { formatCollectionDate } from "../format";

export const APP_MANIFEST = {
  shortName: "Vereadores",
  shortcuts: [
    { name: "Vereadores", shortName: "Vereadores", description: "Perfil e atuação de cada vereador em exercício", url: "/vereadores" },
    { name: "O seu bairro", shortName: "Bairros", description: "O que foi pedido para cada localidade da cidade", url: "/bairros" },
    { name: "Buscar", shortName: "Buscar", description: "Procurar vereador, bairro, tema ou proposição", url: "/buscar" },
  ],
  screenshots: [
    { src: "/capturas/inicio-largo.jpg", sizes: "1280x800", formFactor: "wide", label: "Página inicial no computador" },
    { src: "/capturas/inicio-estreito.jpg", sizes: "824x1830", formFactor: "narrow", label: "Página inicial no celular" },
    { src: "/capturas/vereadores-estreito.jpg", sizes: "824x1830", formFactor: "narrow", label: "Lista de vereadores em exercício no celular" },
  ],
} as const;

export const OFFLINE_NOTICE = {
  saved: (iso: string) =>
    `Sem conexão. Esta é a cópia da página salva neste aparelho em ${formatCollectionDate(iso)}; ela pode não trazer os registros mais recentes.`,
  generic: "Sem conexão. As páginas já abertas neste aparelho continuam disponíveis; os registros mais recentes voltam quando a internet retornar.",
} as const;
