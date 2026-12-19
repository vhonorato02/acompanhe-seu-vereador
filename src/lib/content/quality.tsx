import quality from "@/lib/content/classification-quality.json";
import { percent } from "@/lib/data/analysis";
import { n } from "@/lib/format";

const FEW = 10;
const WEAK = 0.8;
const EXCERPT = 260;

type Measure = (typeof quality)["exact"];

const share = (value: number | null) => (value === null ? "sem casos" : `${Math.round(value * 100)}%`);

function cell(m: Measure) {
  if (m.total === 0) return "sem casos";
  return `${n(m.hits)} de ${n(m.total)} (${percent(m.hits, m.total)}%)${m.total < FEW ? ", poucos casos" : ""}`;
}

const excerpt = (text: string) => (text.length > EXCERPT ? `${text.slice(0, EXCERPT)}…` : text);

const reviewedOn = quality.reviewedOn.split("-").reverse().join("/");

export function ClassificationQuality() {
  const weak = quality.categories.filter((c) => (c.precision.value ?? 1) < WEAK || (c.recall.value ?? 1) < WEAK);
  const { exact, previousExact } = quality;

  return (
    <>
      <p>
        Cobertura e acerto são medidas diferentes. A <strong>cobertura</strong>, mostrada acima, diz quantos pedidos receberam algum assunto, sem
        dizer se o assunto está certo. A <strong>precisão</strong> diz, dos pedidos que a regra pôs num assunto, quantos eram mesmo dele. A{" "}
        <strong>revocação</strong> diz, dos pedidos que eram daquele assunto, quantos a regra encontrou.
      </p>
      <p>
        Em {reviewedOn} conferimos {n(quality.sample)} pedidos: {n(quality.random)} sorteados ao acaso entre tipos, períodos e vereadores, e mais
        até 15 por assunto. Quem conferiu foi um assistente de inteligência artificial, sem ver a resposta da regra e seguindo um critério
        escrito. Nenhuma pessoa da equipe nem auditor externo conferiu. Esses pedidos não foram usados para ajustar a regra, versão{" "}
        {quality.rulesVersion}.
      </p>
      <p>
        Nos {n(exact.total)} sorteados ao acaso, {n(exact.hits)} saíram sem nenhum erro de assunto ({share(exact.value)}; com essa amostra, o
        acerto real pode ficar entre {share(exact.low)} e {share(exact.high)}). A regra anterior acertava {n(previousExact.hits)} (
        {share(previousExact.value)}) na mesma amostra.
      </p>
      <div className="table-scroll" role="region" aria-labelledby="h-quality" tabIndex={0}>
        <table className="quality-table">
          <caption id="h-quality">Precisão e revocação por assunto</caption>
          <thead>
            <tr>
              <th scope="col">Assunto</th>
              <th scope="col">Precisão</th>
              <th scope="col">Revocação</th>
            </tr>
          </thead>
          <tbody>
            {quality.categories.map((c) => (
              <tr key={c.slug}>
                <th scope="row">{c.name}</th>
                <td>{cell(c.precision)}</td>
                <td>{cell(c.recall)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small soft">A precisão usa os sorteados ao acaso e os do próprio assunto. A revocação usa só os sorteados ao acaso.</p>
      <p>
        <strong>Leia com cautela:</strong> {weak.map((c) => c.name).join(", ")} ficaram abaixo de {share(WEAK)} em precisão ou revocação. Nesses
        assuntos, abra a lista e leia as ementas antes de tirar conclusão.
      </p>
      <div className="accordions">
        <details className="accordion">
          <summary>Exemplos de erro por assunto</summary>
          <div className="accordion-body">
            <ul>
              {quality.categories.map((c) => (
                <li key={c.slug}>
                  <strong>{c.name}.</strong>{" "}
                  {c.falsePositive ? `Entrou sem ser do assunto: “${excerpt(c.falsePositive.text)}” ` : "Nenhum assunto a mais na amostra. "}
                  {c.falseNegative ? `Ficou de fora: “${excerpt(c.falseNegative.text)}”` : "Nenhum pedido ficou de fora na amostra."}
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </>
  );
}
