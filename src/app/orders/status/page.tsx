import { PublicEmptyPage } from "@/components/public-empty-page";

export default function OrderStatusPage() {
  return <PublicEmptyPage eyebrow="Замовлення" title="Статус замовлення" description="Статус доступний тільки для оформлених замовлень через захищене посилання або особистий кабінет." note="Публічний пошук за номером замовлення не ввімкнено: він міг би розкрити дані покупців. Після запуску статус буде доступний авторизованому покупцеві." />;
}
