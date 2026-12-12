import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-5 py-16 text-washi">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(201,164,76,0.12),transparent_58%)]"
      />
      <section className="panel relative w-full max-w-xl p-7 text-center sm:p-10">
        <span className="smallcaps text-gold">خطای ۴۰۴ · مسیر گم‌شده</span>
        <h1 className="font-display mt-5 text-3xl font-extrabold leading-[1.2] sm:text-4xl">
          این صفحه رو پیدا نکردیم.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-washi-dim">
          شاید نشانی اشتباهه یا این صفحه دیگه اینجا نیست. بیا برگردیم به شروع مسیر.
        </p>
        <Link href="/" className="btn-primary mt-7">
          برگشت به صفحهٔ اصلی <span aria-hidden="true">←</span>
        </Link>
      </section>
    </main>
  );
}
