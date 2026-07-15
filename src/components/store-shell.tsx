import Image from "next/image";
import Link from "next/link";

export function StoreHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(250,247,242,0.92)] backdrop-blur-xl">
      <div className="announcement">Безкоштовна доставка від 2 000 ₴ · умови доставки уточнюються</div>
      <div className="shell flex min-h-18 items-center justify-between gap-5">
        <Link className="brand" href="/" aria-label="GeraMedic — головна">
          <Image className="brand-logo" src="/brand/gera-logo-bronze.png" alt="GeraMedic" width={200} height={58} priority />
        </Link>
        <nav className="hidden items-center gap-7 text-sm lg:flex" aria-label="Основна навігація">
          <Link href="/catalog">Каталог</Link><Link href="/sets">Набори</Link>
          <Link href="/courses">Навчання</Link><Link href="/certificates">Сертифікати</Link>
          <a href="https://geramedic.com.ua/" rel="noreferrer">Студія</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link className="icon-link hidden sm:inline-flex" href="/favorites">Обране</Link>
          <Link className="icon-link hidden sm:inline-flex" href="/account">Кабінет</Link>
          <Link className="icon-link" href="/cart">Кошик <span aria-hidden="true">0</span></Link>
        </div>
      </div>
      <nav className="mobile-nav lg:hidden" aria-label="Мобільна навігація">
        <Link href="/catalog">Каталог</Link><Link href="/sets">Набори</Link>
        <Link href="/courses">Навчання</Link><Link href="/favorites">Обране</Link><Link href="/account">Кабінет</Link>
      </nav>
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="shop-footer mt-auto border-t border-black/10 bg-[#302c27] text-[#f7f2ea]">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div><Link className="brand" href="/" aria-label="GeraMedic — головна"><Image className="brand-logo" src="/brand/gera-logo-cream.png" alt="GeraMedic" width={200} height={58} /></Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#d6cfc4]">Професійний домашній догляд. Каталог проходить перевірку складів, документів і наявності перед запуском.</p>
        </div>
        <div className="footer-links"><strong>Покупцям</strong><Link href="/delivery">Доставка й оплата</Link><Link href="/returns">Повернення</Link><Link href="/privacy">Конфіденційність</Link><Link href="/orders/status">Статус замовлення</Link></div>
        <div className="footer-links"><strong>GeraMedic</strong><a href="https://geramedic.com.ua/">Сайт студії</a><Link href="/account">Особистий кабінет</Link><Link href="/admin/catalog">Вхід для команди</Link></div>
      </div>
      <div className="shell border-t border-white/15 py-5 text-xs text-[#d6cfc4]">© GeraMedic · Preview-середовище · Платежі лише mock/sandbox</div>
    </footer>
  );
}

export function PageShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return <><StoreHeader />{children}<StoreFooter /></>;
}

export function ReviewNotice({ compact = false }: Readonly<{ compact?: boolean }>) {
  return <aside className={compact ? "review-notice compact" : "review-notice"} role="status"><span>NEEDS_REVIEW</span><p>Позиція ще не опублікована: команда перевіряє відсутні дані та документи.</p></aside>;
}
