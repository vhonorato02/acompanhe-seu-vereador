export default function Loading() {
  return (
    <div className="esqueleto-grade" role="status" aria-busy="true" aria-label="Carregando conteúdo">
      <div className="esqueleto-bloco alto" />
      <div className="esqueleto-bloco" />
      <div className="esqueleto-bloco" />
    </div>
  );
}
