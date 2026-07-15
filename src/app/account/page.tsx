import { PageShell } from "@/components/store-shell";

export default function AccountPage() {
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Особистий простір</p><h1>Кабінет</h1><p>Замовлення, адреси, цифрові матеріали й налаштування профілю.</p></div></header><section className="shell empty-state"><div className="empty-state-mark">G</div><h2>Особистий кабінет тимчасово недоступний</h2><p>Ми повідомимо про відкриття входу разом із запуском магазину.</p></section></main></PageShell>;
}
