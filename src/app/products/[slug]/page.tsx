import { PublicEmptyPage } from "@/components/public-empty-page";

export default function ProductPage() {
  return <PublicEmptyPage eyebrow="Товар" title="Сторінка товару недоступна" description="Деталі та купівля з’являються тільки після завершення перевірки даних і публікації позиції." note="Ми не показуємо назву, ціну, фото чи склад позицій зі статусом NEEDS_REVIEW." />;
}
