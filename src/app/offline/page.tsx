import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sem conexão",
  robots: { index: false },
};

export default function Offline() {
  return (
    <div className="prosa">
      <h1>Sem conexão</h1>
      <p className="lede">
        Você está sem internet. Para ver os documentos da Câmara, conecte o aparelho novamente.
      </p>
      <p>
        Quando a conexão voltar, <a href="">recarregue a página</a>.
      </p>
    </div>
  );
}
