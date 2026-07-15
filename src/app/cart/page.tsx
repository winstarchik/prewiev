import Link from "next/link";
import { PageShell } from "@/components/store-shell";

export default function CartPage() {
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Ваш вибір</p><h1>Кошик</h1></div></header><div className="shell cart-layout"><section className="panel"><h2>Кошик порожній</h2><p className="text-[var(--muted)] leading-7">Доступні товари можна буде додати після відкриття каталогу.</p><Link className="button secondary mt-5" href="/catalog">До каталогу</Link></section><aside className="panel"><h2>Разом</h2><div className="summary-row"><span>Товари</span><span>0 ₴</span></div><div className="summary-row"><span>Доставка</span><span>—</span></div><div className="summary-row total"><span>До сплати</span><span>0 ₴</span></div><span className="button primary disabled mt-6 w-full" aria-disabled="true">Оформити замовлення</span><p className="mt-4 text-xs leading-5 text-[var(--muted)]">Оплата стане доступною разом із товарами.</p></aside></div></main></PageShell>;
}
