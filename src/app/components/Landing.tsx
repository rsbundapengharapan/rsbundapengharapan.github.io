"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineArrowRight,
  HiOutlineArrowUpRight,
  HiOutlinePhone,
} from "react-icons/hi2";
import { FaQuoteLeft } from "react-icons/fa6";

const SLIDES = [
  { image: "/images/rsbp-front.webp", alt: "Tampak depan RS Bunda Pengharapan Merauke" },
  { image: "/images/radiologi.webp", alt: "Layanan radiologi dan USG RS Bunda Pengharapan" },
  { image: "/images/ruangan-bed.webp", alt: "Ruangan rawat inap RS Bunda Pengharapan" },
  { image: "/images/tampak-depan-2.webp", alt: "Halaman depan RS Bunda Pengharapan" },
];

export default function Landing() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
      setProgressKey((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(slideInterval);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setProgressKey((prev) => prev + 1);
  };

  const scrollToCall = () => {
    document.getElementById("call-section")?.scrollIntoView({ behavior: "smooth" });
    window.history.replaceState(null, "", "#call-section");
  };

  return (
    <section className="px-4 pt-4 sm:px-6 lg:px-8">
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-12">
        {/* Hero slideshow */}
        <div className="relative isolate h-[420px] rounded-3xl bg-white [clip-path:inset(0_round_1.5rem)] sm:h-[480px] lg:col-span-7 lg:h-[540px]">
          {SLIDES.map((slide, index) => (
            <div
              key={slide.image}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                index === currentSlide ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden={index !== currentSlide}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
                style={{
                  maskImage: "linear-gradient(to top, transparent 0%, black 55%)",
                  WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 55%)",
                }}
              />
            </div>
          ))}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hero-fade" gradientUnits="userSpaceOnUse" x1="50" y1="50" x2="30" y2="150">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.35" stopColor="#fff" stopOpacity="1" />
              </linearGradient>
            </defs>
            <polygon points="0,40 100,60 100,100 0,100" fill="url(#hero-fade)" />
          </svg>

          {/* Slide progress */}
          <div className="absolute right-5 top-5 flex items-center gap-1.5">
            {SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`Tampilkan foto ${index + 1} dari ${SLIDES.length}`}
                aria-current={index === currentSlide}
                className="group flex h-7 w-8 items-center"
              >
                <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-cusblue/30 transition-colors group-hover:bg-cusblue/50">
                  {index === currentSlide && (
                    <span
                      key={`progress-${progressKey}-${index}`}
                      className="block h-full w-full origin-left rounded-full bg-cusblue"
                      style={{ animation: "progress-fill 5000ms linear forwards" }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
            <FaQuoteLeft className="mb-3 h-8 w-8 text-cusblue" aria-hidden="true" />
            <h1
              className="max-w-xl text-balance text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
              style={{ textShadow: "0 4px 14px rgba(43, 101, 174, 0.7)" }}
            >
              Kasih yang Menyembuhkan
            </h1>
            <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-gray-700 sm:text-base">
              Pelayanan kesehatan yang cepat, tepat, dan informatif untuk masyarakat Merauke dan Papua Selatan.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/schedule"
                className="inline-flex items-center gap-2 rounded-xl bg-cusblue px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#24589B] active:scale-95"
              >
                Lihat Jadwal Dokter
                <HiOutlineArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-900/20 bg-white/70 px-5 py-3 text-sm font-semibold text-gray-900 transition-all duration-200 hover:border-gray-900/40 hover:bg-white active:scale-95"
              >
                Tentang RSBP
              </Link>
            </div>
          </div>
        </div>

        {/* Quick access tiles */}
        <div className="grid grid-cols-2 grid-rows-[1.15fr_1fr] gap-3 sm:gap-4 lg:col-span-5">
          <Link
            href="/about"
            className="group relative isolate col-span-2 min-h-[200px] rounded-3xl bg-white [clip-path:inset(0_round_1.5rem)]"
          >
            <Image
              src="/images/direktur.webp"
              alt="Direktur RS Bunda Pengharapan"
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              style={{
                maskImage: "linear-gradient(to top, transparent 0%, black 50%)",
                WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 50%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-white via-white/70 to-transparent" />
            <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-cusblue text-white shadow-sm transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <HiOutlineArrowUpRight className="h-5 w-5" />
            </span>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h2 className="text-lg font-bold text-gray-900">Tentang RSBP</h2>
              <p className="mt-0.5 text-sm text-gray-600">Visi, misi & fasilitas</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={scrollToCall}
            className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-3xl bg-cusblue p-4 text-left transition-colors duration-300 hover:bg-[#24589B]"
            aria-label="Hubungi admisi RS Bunda Pengharapan"
          >
            <span className="flex flex-1 items-center justify-center">
              <span className="relative flex h-36 w-36 items-center justify-center">
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120" aria-hidden="true">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <line
                      key={i}
                      x1="60"
                      y1="2"
                      x2="60"
                      y2="10"
                      stroke="#fff"
                      strokeOpacity="0.4"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      transform={`rotate(${(i * 360) / 28} 60 60)`}
                    />
                  ))}
                </svg>
                <HiOutlinePhone className="relative h-20 w-20 text-white transition-transform duration-300 group-hover:scale-105" />
              </span>
            </span>
            <div>
              <span className="text-sm font-semibold text-white">Hubungi</span>
              <p className="mt-0.5 text-xs text-white/80">Admisi & pendaftaran</p>
            </div>
          </button>

          <div className="group relative isolate min-h-[150px] rounded-3xl bg-white [clip-path:inset(0_round_1.5rem)]">
            <Image
              src="/images/radiologi.webp"
              alt="Pemeriksaan MCU di laboratorium dan radiologi RS Bunda Pengharapan"
              fill
              sizes="(min-width: 1024px) 19vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              style={{
                maskImage: "linear-gradient(to top, transparent 0%, black 50%)",
                WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 50%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-white via-white/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <h2 className="text-sm font-semibold text-gray-900">MCU</h2>
              <p className="mt-0.5 text-xs text-gray-600">Lab & radiologi</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes progress-fill {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
      `}</style>
    </section>
  );
}
