import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center bg-[radial-gradient(circle_at_top_left,#f1e8db_0,transparent_42%)] px-6 py-20">
      <section className="mx-auto w-full max-w-5xl rounded-[2rem] border border-stone-200 bg-[rgba(255,253,249,0.92)] p-8 shadow-[0_24px_80px_rgba(73,56,38,0.10)] sm:p-14">
        <p className="mb-8 text-xs font-semibold uppercase tracking-[0.24em] text-[#9a7146]">
          GeraMedic · Shop foundation
        </p>
        <h1 className="max-w-3xl font-serif text-5xl leading-[1.02] text-[#27231f] sm:text-7xl">
          Професійний догляд, спроєктований безпечно.
        </h1>
        <p className="mt-7 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
          Каталог готується до перевірки власницею. Неповні товари, набори та курси не
          публікуються й залишаються у статусі NEEDS_REVIEW.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <span className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700">
            Sandbox payments only
          </span>
          <span className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700">
            Server-side pricing
          </span>
          <Link
            className="rounded-full bg-[#9a7146] px-5 py-2 text-sm font-semibold text-white outline-offset-4 hover:bg-[#7f5b38] focus-visible:outline-2 focus-visible:outline-[#9a7146]"
            href="/api/health"
          >
            Health check
          </Link>
        </div>
      </section>
    </main>
  );
}
