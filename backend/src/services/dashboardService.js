import { featuredItems, stats } from "../data/mockData.js";

export async function getDashboardData() {
  return {
    hero: {
      title: "Alugue itens entre vizinhos com seguranca e praticidade",
      subtitle:
        "Uma plataforma white-label para condominios monetizarem a economia compartilhada entre moradores."
    },
    stats,
    featuredItems,
    benefits: [
      "Itens ociosos viram renda extra para os moradores.",
      "As locacoes acontecem dentro do proprio condominio.",
      "O sindico ganha governanca e visibilidade sobre a operacao."
    ]
  };
}
