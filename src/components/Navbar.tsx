
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" className="text-2xl font-extrabold tracking-tight text-emerald-700">
          Fix<span className="text-gray-900">Mate</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-medium text-gray-700 hover:text-emerald-700">
            Home
          </Link>
          <Link href="/services" className="text-sm font-medium text-gray-700 hover:text-emerald-700">
            Services
          </Link>
          <Link href="/about" className="text-sm font-medium text-gray-700 hover:text-emerald-700">
            About
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/sign-in"
            className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 sm:inline-block"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}
