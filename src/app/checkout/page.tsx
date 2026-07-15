import { PageShell } from "@/components/store-shell";

export default function CheckoutPage() {
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Оформлення замовлення</p><h1>Ваше замовлення</h1><p>Перед оплатою ми завжди перевіряємо ціни, наявність і підсумок.</p></div></header><section className="shell empty-state"><div className="empty-state-mark">0</div><h2>Немає доступних позицій</h2><p>Поверніться до оформлення після відкриття каталогу.</p></section></main></PageShell>;
}
