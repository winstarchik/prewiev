import { PublicEmptyPage } from "@/components/public-empty-page";
import { getPublicProducts } from "@/domain/catalog";

export default function CatalogPage() {
  const products = getPublicProducts();
  return <PublicEmptyPage eyebrow="Каталог · 0 опубліковано" title="Професійний догляд" description="Засоби для очищення, активного догляду, відновлення та щоденного захисту." note={products.length === 0 ? "Усі надані позиції мають статус NEEDS_REVIEW. Ми не показуємо неповні картки та не дозволяємо додавати їх у кошик." : "Каталог оновлюється."} />;
}
