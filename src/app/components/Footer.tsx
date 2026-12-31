import Image from "next/image";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="mt-4 rounded-b-3xl border-t border-gray-100 bg-white px-6 py-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-gray-500">
        <span>&copy; RSBP 2001 - {currentYear}. All rights reserved.</span>
        <span aria-hidden="true">&middot;</span>
        <a
          href="https://arwildo.com"
          target="_blank"
          rel="noopener dofollow"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-cusblue"
        >
          Website by
          <Image src="/images/logo-arwildo-software-simple.webp" alt="Arwildo Software" width={127} height={55} className="h-5 w-auto" />
        </a>
      </div>
    </footer>
  );
}
