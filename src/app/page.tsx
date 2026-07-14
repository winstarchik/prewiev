import Link from "next/link";

import { PageShell } from "@/components/store-shell";

export default function Home() {
  return (
    <PageShell><main>
      <section className="hero"><div className="shell hero-grid">
        <div className="hero-copy"><p className="eyebrow">GeraMedic · professional home care</p><h1>Догляд, що починається з уважного вибору.</h1><p className="lede">Професійні формули та продумані комплекси для щоденного ритуалу. Кожна позиція з’явиться у продажу лише після перевірки документів і наявності.</p><div className="flex flex-wrap gap-3"><Link className="button primary" href="/catalog">Переглянути каталог</Link><Link className="button secondary" href="/courses">Навчання GeraMedic</Link></div></div>
        <div className="hero-art" aria-label="Каталог готується до запуску"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="bottle bottle-one"><span>GERA</span><b>MEDIC</b></div><div className="bottle bottle-two"><span>GERA</span><b>MEDIC</b></div><p>verified care<br /><strong>coming soon</strong></p></div>
      </div></section>
      <section className="section shell"><div className="section-heading"><div><p className="eyebrow">Категорії</p><h2>Ваш ритуал догляду</h2></div><Link href="/catalog">Увесь каталог →</Link></div><div className="category-grid">
        {[["01","Очищення","М’який початок щоденного ритуалу"],["02","Активний догляд","Сироватки та флюїди"],["03","Креми","Підтримка і відновлення"],["04","Захист","Щоденний завершальний крок"]].map(([number,title,description]) => <Link className="category-card" href="/catalog" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p><b>Переглянути →</b></Link>)}
      </div></section>
      <section className="editorial"><div className="shell editorial-grid"><div className="editorial-art"><span>G</span></div><div><p className="eyebrow">Підхід GeraMedic</p><h2>Менше випадкових засобів. Більше системності.</h2><p>Ми готуємо каталог так, щоб ціни, склад наборів, рекомендації та обмеження були прозорими. Непідтверджені твердження не публікуються.</p><Link className="text-link" href="/sets">Дізнатися про комплекси →</Link></div></div></section>
      <section className="section shell launch-panel"><p className="eyebrow">Каталог на перевірці</p><h2>Першими дізнайтеся про відкриття</h2><p>Поки команда уточнює об’єми, залишки та документи, оформлення замовлень вимкнено. Жодних production-платежів не підключено.</p><div className="status-pills"><span>8 позицій на перевірці</span><span>4 підтверджені набори</span><span>mock / sandbox only</span></div></section>
    </main></PageShell>
  );
}
