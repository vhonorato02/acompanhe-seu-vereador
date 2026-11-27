export default function Loading() {
  return (
    <div className="skeleton-grid" role="status" aria-busy="true" aria-label="Carregando conteúdo">
      <div className="skeleton-block tall" />
      <div className="skeleton-block" />
      <div className="skeleton-block" />
    </div>
  );
}
