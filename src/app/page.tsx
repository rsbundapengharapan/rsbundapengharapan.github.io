"use client";

import Navbar from "./components/Navbar";
import Landing from "./components/Landing";
import Info from "./components/Info";
import BeritaTerbaru from "./components/BeritaTerbaru";
import Location from "./components/Location";
import Call from "./components/Call";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main className="mx-auto my-2 min-h-screen w-[calc(100%-1rem)] max-w-7xl rounded-3xl bg-cuswhite font-avenir sm:my-4 sm:w-[calc(100%-2rem)]">
      <Navbar />
      <Landing />
      <Info />
      <BeritaTerbaru />
      <Location />
      <Call />
      <Footer />
    </main>
  );
}
