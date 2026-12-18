export const NEIGHBORHOOD_VARIANTS: ReadonlyArray<{ name: string; variants: readonly string[] }> = [
  { name: "Araretama", variants: ["Araretama - SP"] },
  { name: "Shangrilá", variants: ["Shangri-lá", "Shangri-la", "Shangrila", "Shangri Lá", "Shangri"] },
  { name: "Bom Sucesso", variants: ["Bonsucesso"] },
  { name: "Jardim Eloyna", variants: ["Jardim Eloina", "Jardim Eloína", "Jardim Heloyna"] },
  { name: "Massaim", variants: ["Massain", "Maçaim"] },
  { name: "Jardim Rezende", variants: ["Jardim Resende"] },
  { name: "Laerte Assumpção", variants: ["Laerte Assunção"] },
  { name: "Alto do Cardoso", variants: ["Alto Cardoso"] },
  { name: "Alto Tabaú", variants: ["Alto do Tabaú"] },
  { name: "Vitória Park", variants: ["Vitória Parque"] },
  { name: "Chácara da Galega", variants: ["Chácara Galega", "Chácaras Galega", "Galega"] },
  { name: "Ipê II", variants: ["Ipê 2"] },
  { name: "Terra dos Ipês II", variants: ["Terra dos Ipê II"] },
  { name: "Ipê I", variants: ["Ipê 1"] },
  { name: "Marieta Azeredo", variants: ["Marieta Aparecida Azeredo"] },
  { name: "Distrito de Moreira César", variants: ["Moreira César", "Distrito de Moreira"] },
];

export const EXCLUDED_NEIGHBORHOODS: readonly string[] = [
  "Residencial", "Loteamento", "Jardim", "Vila", "Parque", "Santa", "São", "Conjunto", "Bairro", "Bairros",
  "Pindamonhangaba", "Município", "Cidade", "Outras", "Outros", "Região", "Zona",
];
