import Image from "next/image";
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
