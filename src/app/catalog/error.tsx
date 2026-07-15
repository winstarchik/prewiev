"use client";

export default function CatalogError({ unstable_retry }: Readonly<{ error: Error; unstable_retry: () => void }>) {
  return <main><section className="shell empty-state"><div className="empty-state-mark">!</div><h1>Не вдалося завантажити каталог</h1><p>Спробуйте ще раз трохи пізніше.</p><button className="button primary" type="button" onClick={unstable_retry}>Спробувати знову</button></section></main>;
}
