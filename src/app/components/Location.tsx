import {
  HiOutlineMapPin,
  HiOutlineIdentification,
  HiOutlineTruck,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
  HiOutlineSun,
  HiOutlineMoon,
} from "react-icons/hi2";
import { FaInstagram } from "react-icons/fa6";

const CONTACTS = [
  { label: "Admisi / Pendaftaran", value: "0813-4301-1641", href: "tel:+6281343011641", icon: HiOutlineIdentification },
  { label: "Ambulans", value: "0812-8667-8343", href: "tel:+6281286678343", icon: HiOutlineTruck },
  { label: "Layanan Pengaduan", value: "0821-9931-3962", href: "tel:+6282199313962", icon: HiOutlineChatBubbleLeftRight },
];

export default function Location() {
  return (
    <section id="location-section" className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="grid gap-8 rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:gap-10 lg:p-10">
        <div>
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-gray-900">
            <HiOutlineMapPin className="h-5 w-5 text-cusblue" />
            Lokasi &amp; Kontak
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Jl. Tujuh Wali-Wali, Kamundu, RT.20/RW.04, Kec. Merauke, Kabupaten Merauke, Papua Selatan 99616.
          </p>

          <dl className="mt-4 divide-y divide-gray-100 text-sm">
            {CONTACTS.map(({ label, value, href, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-gray-600">
                  <Icon className="h-4 w-4 shrink-0 text-cusblue" />
                  {label}
                </dt>
                <dd className="shrink-0">
                  <a href={href} className="font-semibold tabular-nums text-gray-900 transition-colors hover:text-cusblue">
                    {value}
                  </a>
                </dd>
              </div>
            ))}
          </dl>

          <a
            href="https://www.instagram.com/rsbundapengharapan/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cusblue hover:underline"
          >
            <FaInstagram className="h-4 w-4" />
            Instagram @rsbundapengharapan
          </a>
        </div>

        <div className="border-t border-gray-100 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-gray-900">
            <HiOutlineClock className="h-5 w-5 text-cusblue" />
            Jam Besuk
          </h2>
          <p className="mt-1 text-sm text-gray-500">Pasien rawat inap</p>

          <dl className="mt-5 space-y-3.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-gray-600">
                <HiOutlineSun className="h-4 w-4 text-amber-500" />
                Sesi siang
              </dt>
              <dd className="font-semibold tabular-nums text-gray-900">12.00 – 14.00 WIT</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-gray-600">
                <HiOutlineMoon className="h-4 w-4 text-cusblue" />
                Sesi sore/malam
              </dt>
              <dd className="font-semibold tabular-nums text-gray-900">17.00 – 21.00 WIT</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
