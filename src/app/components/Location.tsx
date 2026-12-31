import {
  HiOutlineMapPin,
  HiOutlineIdentification,
  HiOutlineTruck,
  HiOutlineChatBubbleLeftRight,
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

        <div className="relative min-h-[280px] overflow-hidden rounded-2xl border border-gray-100 bg-cuswhite lg:min-h-0">
          <iframe
            src="https://www.google.com/maps?q=RS+Bunda+Pengharapan+Merauke&z=16&hl=id&output=embed"
            title="Lokasi RS Bunda Pengharapan di Google Maps"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute left-0 top-0 h-[calc(100%+19px)] w-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
