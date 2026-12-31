import Image from "next/image";
import { FaQuoteLeft } from "react-icons/fa6";
import Navbar from "../components/Navbar";
import Call from "../components/Call";
import Footer from "../components/Footer";

export default function About() {
  return (
    <main className="mx-auto my-2 min-h-screen w-[calc(100%-1rem)] max-w-7xl rounded-3xl bg-cuswhite font-avenir sm:my-4 sm:w-[calc(100%-2rem)]">
      <Navbar />
      <div className="space-y-4 px-4 py-4 sm:px-6 lg:px-8">
        <section className="grid overflow-hidden rounded-3xl border border-gray-100 bg-white lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center p-6 sm:p-8 lg:order-1 lg:p-12">
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-gray-900 sm:text-4xl">
              Tentang RS Bunda Pengharapan
            </h1>
            <p className="mt-4 max-w-prose text-pretty text-base leading-relaxed text-gray-600 sm:text-lg">
              Rumah Sakit Bunda Pengharapan adalah rumah sakit yang berkomitmen untuk memberikan pelayanan kesehatan
              terbaik bagi masyarakat. Kami memiliki berbagai fasilitas dan layanan medis yang lengkap untuk memenuhi
              kebutuhan kesehatan Anda.
            </p>
          </div>
          <div className="relative order-1 min-h-[260px] lg:order-2 lg:min-h-[380px]">
            <Image
              src="/images/du.webp"
              alt="Gedung RS Bunda Pengharapan"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">Profil RS Bunda Pengharapan</h2>
              <p className="mt-4 max-w-prose text-pretty text-base leading-relaxed text-gray-700">
                RS Bunda Pengharapan adalah rumah sakit umum yang dikelola oleh Yayasan Santa Maria Lourdes. Rumah sakit
                ini mulai melayani masyarakat Merauke pada 3 Februari 2001 di kawasan Kelapa Lima, kemudian pindah ke
                lokasi barunya di Jl. Tujuh Wali-Wali, Kamundu, dengan bangunan yang lebih representatif dan
                pengembangan pelayanan yang terus berjalan.
              </p>
              <ol className="mt-6 space-y-4 border-l-2 border-cusblue/15 pl-5">
                <li className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full bg-cusblue" />
                  <p className="text-sm font-semibold text-gray-900">3 Februari 2001 &mdash; Awal berdiri</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-gray-600">
                    RS Bunda Pengharapan mulai beroperasi dan melayani masyarakat di kawasan Kelapa Lima, Merauke.
                  </p>
                </li>
                <li className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full bg-cusblue" />
                  <p className="text-sm font-semibold text-gray-900">2019 &mdash; Relokasi ke lokasi baru</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-gray-600">
                    Fasilitas di lokasi baru diresmikan 25 Maret 2019, dan pelayanan resmi pindah ke Jl. Tujuh
                    Wali-Wali, Kamundu, pada 27 Mei 2019.
                  </p>
                </li>
                <li className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full bg-cusblue" />
                  <p className="text-sm font-semibold text-gray-900">3 Februari 2026 &mdash; HUT ke-25</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-gray-600">
                    Genap 25 tahun RS Bunda Pengharapan melayani dengan semangat &ldquo;Kasih yang Menyembuhkan&rdquo;.
                  </p>
                </li>
              </ol>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">Data Singkat</h3>
              <dl className="mt-4 divide-y divide-gray-100 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-gray-500">Nama</dt>
                  <dd className="text-right font-semibold text-gray-900">RS Bunda Pengharapan</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-gray-500">Jenis</dt>
                  <dd className="text-right font-semibold text-gray-900">Rumah Sakit Umum</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-gray-500">Pengelola</dt>
                  <dd className="text-right font-semibold text-gray-900">Yayasan Santa Maria Lourdes</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-gray-500">Alamat</dt>
                  <dd className="text-right font-semibold text-gray-900">
                    Jl. Tujuh Wali-Wali, Kamundu, Merauke
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-gray-500">Direktur</dt>
                  <dd className="text-right font-semibold text-gray-900">dr. Betharia Susi, KRCHN, MARS</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="grid overflow-hidden rounded-3xl border border-gray-100 bg-white lg:grid-cols-[minmax(0,340px)_1fr]">
          <div className="relative min-h-[320px] bg-cuswhite lg:min-h-[420px]">
            <Image
              src="/images/direktur.webp"
              alt="dr. Betharia Susi, KRCHN, MARS — Direktur RS Bunda Pengharapan Merauke"
              fill
              sizes="(min-width: 1024px) 340px, 100vw"
              className="object-cover object-top"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
            <FaQuoteLeft className="h-7 w-7 text-cusblue" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">dr. Betharia Susi, KRCHN, MARS</h2>
            <p className="mt-1 text-sm font-semibold text-cusblue">Direktur RS Bunda Pengharapan Merauke</p>
            <blockquote className="mt-5 max-w-prose text-pretty text-base leading-relaxed text-gray-700 sm:text-lg">
              &ldquo;Selama dua puluh lima tahun ini kami hadir bukan sekadar sebagai institusi kesehatan, tetapi
              sebagai tempat di mana harapan diberikan dan kemanusiaan dipulihkan.&rdquo;
            </blockquote>
            <p className="mt-3 text-sm text-gray-500">
              Disampaikan pada perayaan HUT ke-25 RS Bunda Pengharapan, 3 Februari 2026.
            </p>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="relative min-h-[260px] overflow-hidden rounded-3xl bg-gray-100 lg:min-h-[360px]">
            <Image
              src="/images/pelayanan-2.webp"
              alt="Pelayanan pasien di RS Bunda Pengharapan"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex items-center rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 lg:p-10">
            <p className="max-w-prose text-pretty text-base leading-relaxed text-gray-700 sm:text-lg">
              Kami memiliki tim medis yang profesional dan berpengalaman di berbagai bidang spesialisasi. Dengan
              dukungan teknologi medis terkini, kami siap memberikan pelayanan kesehatan yang cepat, tepat, dan akurat.
            </p>
          </div>
        </section>

        <section className="grid overflow-hidden rounded-3xl border border-gray-100 bg-white lg:grid-cols-2">
          <div className="order-2 p-6 sm:p-8 lg:order-1 lg:p-12">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Visi, Misi &amp; Motto</h2>
            <dl className="mt-6 space-y-5">
              <div>
                <dt className="text-sm font-semibold text-cusblue">Visi</dt>
                <dd className="mt-1 max-w-prose text-pretty leading-relaxed text-gray-700">
                  Menjadi rumah sakit pilihan utama bagi semua kalangan.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-cusblue">Misi</dt>
                <dd className="mt-1 max-w-prose text-pretty leading-relaxed text-gray-700">
                  Memberikan pelayanan yang cepat, tepat, dan informatif dengan semangat cinta kasih.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-cusblue">Motto</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">&ldquo;Kasih yang Menyembuhkan&rdquo;.</dd>
              </div>
            </dl>
          </div>
          <div className="relative order-1 min-h-[260px] lg:order-2 lg:min-h-[380px]">
            <Image
              src="/images/pelayanan-1.webp"
              alt="Fasilitas pelayanan RS Bunda Pengharapan"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>
      </div>
      <Call />
      <Footer />
    </main>
  );
}
