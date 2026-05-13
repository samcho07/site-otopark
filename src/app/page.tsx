import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-slate-900">
          Site Otopark Kayıt Sistemi
        </h1>

        <p className="mt-4 text-slate-600">
          48 daireli sitemizde otopark düzenini sağlamak için araç kayıt sistemi.
          Plakalar listede gizlenmiş şekilde gösterilir.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/register"
            className="rounded-2xl bg-blue-600 px-6 py-5 text-center font-semibold text-white shadow hover:bg-blue-700"
          >
            Araç Kaydı Yap
          </Link>

          <Link
            href="/list"
            className="rounded-2xl bg-slate-900 px-6 py-5 text-center font-semibold text-white shadow hover:bg-slate-800"
          >
            Araç Listesini Gör
          </Link>
        </div>

        <div className="mt-8 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">
          Her daire için 1 araçlık otopark hakkı esas alınır. Birden fazla araç
          kaydı yapılabilir ancak fazla araçlar sistemde ayrıca görünür.
        </div>
      </div>
    </main>
  );
}