import Image from "next/image";
import { HiOutlinePhone } from "react-icons/hi2";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa6";

const SOCIALS = [
  { href: "https://www.facebook.com/rsbundapengharapan/", label: "Facebook RS Bunda Pengharapan", icon: FaFacebookF },
  { href: "https://www.instagram.com/rsbundapengharapan/", label: "Instagram RS Bunda Pengharapan", icon: FaInstagram },
  { href: "https://youtube.com/@rsbundapengharapan", label: "YouTube RS Bunda Pengharapan", icon: FaYoutube },
];

export default function Call() {
  return (
    <section id="call-section" className="px-4 pt-4 sm:px-6 lg:px-8">
      <div className="grid items-center gap-8 rounded-3xl bg-cusblue p-6 text-white sm:p-8 lg:grid-cols-[1fr_auto] lg:p-12">
        <div>
          <h2 className="text-2xl font-bold text-balance">Hubungi Kami</h2>
          <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-white/80 sm:text-base">
            Untuk informasi lebih lanjut, silakan hubungi kami
          </p>
          <a
            href="tel:+6281343011641"
            className="mt-5 inline-flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-lg font-semibold text-white transition-colors hover:bg-white/15"
          >
            <HiOutlinePhone className="h-5 w-5" />
            0813-4301-1641
          </a>
          <div className="mt-5 flex items-center gap-2">
            {SOCIALS.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:bg-white hover:text-cusblue"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <div className="rounded-2xl bg-white p-3">
            <Image
              src="/images/QR-survey-kepuasan-rsbp.png"
              alt="QR code survei kepuasan pasien RS Bunda Pengharapan"
              width={132}
              height={132}
              className="h-28 w-28 sm:h-32 sm:w-32"
            />
          </div>
          <p className="max-w-[220px] text-sm leading-relaxed text-white/80 lg:text-right">
            Scan untuk mengisi kepuasan dan pengalaman anda di RSBP.
          </p>
        </div>
      </div>
    </section>
  );
}
