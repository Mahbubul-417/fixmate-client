
import Link from "next/link";

const categories = [
  "AC Repair",
  "Refrigerator Repair",
  "Washing Machine Repair",
  "TV Repair",
  "Plumbing",
  "Electrical",
];

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-block">
            <h2 className="text-2xl font-extrabold text-white">
              Fix<span className="text-emerald-400">Mate</span>
            </h2>
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400">
            Your trusted partner for home appliance repairs. Connect with
            skilled technicians and get reliable repair services with FixMate.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold text-white">Quick Links</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link href="/" className="transition hover:text-emerald-400">
              Home
            </Link>
            <Link
              href="/services"
              className="transition hover:text-emerald-400"
            >
              Services
            </Link>
            <Link
              href="/about"
              className="transition hover:text-emerald-400"
            >
              About
            </Link>
          </div>
        </div>

        {/* Popular Categories */}
        <div>
          <h3 className="font-semibold text-white">Popular Categories</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            {categories.map((category) => (
              <Link
                key={category}
                href={`/services?category=${encodeURIComponent(category)}`}
                className="transition hover:text-emerald-400"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-semibold text-white">Contact Us</h3>

          <div className="mt-4 space-y-4 text-sm text-gray-400">
            <div>
              <p className="mb-1 font-medium text-white">Email</p>
              <a
                href="mailto:your-email@example.com"
                className="transition hover:text-emerald-400"
              >
                your-email@example.com
              </a>
            </div>

            <div>
              <p className="mb-1 font-medium text-white">Phone</p>
              <a
                href="tel:+8801XXXXXXXXX"
                className="transition hover:text-emerald-400"
              >
                +880 1XXX-XXXXXX
              </a>
            </div>

            <div>
              <p className="mb-1 font-medium text-white">Address</p>
              <p>Your business address, Bangladesh</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-gray-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-6 sm:flex-row lg:px-8">
          <p className="text-center text-sm text-gray-500">
            © 2026 FixMate. All rights reserved.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-5">
            <a
              href="https://facebook.com/your-page"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="transition hover:text-emerald-400"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.3 1.6-4.3 4.5v2.1H7v3.2h2.9V21h3.6Z" />
              </svg>
            </a>

            <a
              href="https://instagram.com/your-page"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="transition hover:text-emerald-400"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href="https://linkedin.com/company/your-page"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="transition hover:text-emerald-400"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.5 9h3.4v11H3.5V9Zm5.5 0h3.3v1.5h.1c.5-.9 1.6-1.8 3.3-1.8 3.5 0 4.2 2.3 4.2 5.3V20h-3.4v-5.3c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V20H9V9Z" />
              </svg>
            </a>

            {/* New X Logo */}
            <a
              href="https://x.com/your-page"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="transition hover:text-emerald-400"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.5L5.4 22H2.2l7.3-8.4L1.8 2h6.5l4.5 6.8L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
