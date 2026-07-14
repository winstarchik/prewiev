import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { PageShell, ReviewNotice } from "@/components/store-shell";
import { getAdminCatalogEvidence } from "@/domain/catalog";
import { formatMoney, money } from "@/domain/money";
import { isServerConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

async function mayReadAdminCatalog(): Promise<boolean> {
  if (!isServerConfigured()) return false;
  const [{ auth }, { getPrisma }] = await Promise.all([import("@/lib/auth"), import("@/lib/db")]);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) redirect("/account");
  const assignments = await getPrisma().userRole.findMany({ where: { userId: session.user.id }, include: { role: true } });
  return assignments.some(({ role }) => role.code === "SUPER_ADMIN" || role.code === "ADMIN" || role.code === "ORDER_MANAGER");
}

function mediaPath(path: string | null): string | null {
  return path ? `/media/review/${path.replace(/^photos\//, "")}` : null;
}

export default async function AdminCatalogPage(){
  const allowed=await mayReadAdminCatalog();
  if(!allowed)return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Admin · protected</p><h1>Перегляд каталогу</h1></div></header><section className="shell empty-state"><div className="empty-state-mark">!</div><h2>Доступ закрито</h2><p>Preview потребує налаштованої авторизації та ролі ADMIN, SUPER_ADMIN або ORDER_MANAGER. Дані NEEDS_REVIEW не віддаються анонімно.</p></section></main></PageShell>;
  const products=getAdminCatalogEvidence();
  return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Admin · evidence preview</p><h1>Перевірка каталогу</h1><p>Цей екран не є публічним магазином. Публікація потребує заповнення всіх блокувальних полів і окремої дії користувача з правом catalog:publish.</p></div></header><div className="shell py-12"><ReviewNotice/><div className="admin-grid mt-8">{products.map(product=>{const image=mediaPath(product.image);return <article className="admin-card" key={product.id}>{image?<Image src={image} alt="" width={700} height={700}/>:<div className="admin-card-placeholder">Фото відсутнє</div>}<div className="admin-card-body"><p className="eyebrow">{product.status}</p><h3>{product.name}</h3><dl><dt>Ціна власниці</dt><dd>{formatMoney(money(product.price_minor))}</dd><dt>Відсутні поля</dt><dd className="missing">{product.missing_fields.length}</dd><dt>Review flags</dt><dd>{product.review_flags.length}</dd></dl></div></article>})}</div></div></main></PageShell>;
}
