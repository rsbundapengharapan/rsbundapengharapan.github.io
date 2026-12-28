"use client"

import Navbar from "./components/Navbar";
import Landing from "./components/Landing";
import Info from "./components/Info";
import BeritaTerbaru from "./components/BeritaTerbaru";
import Location from "./components/Location";
import Call from "./components/Call";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
      <Navbar />
      <Landing />
      <Info />
      <BeritaTerbaru />
      <Location />
      <Call />
      <Footer />
    </main>
  )
}
