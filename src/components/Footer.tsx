
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Fix<span className="text-emerald-400">Mate</span>
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400">
            Reliable repair services for your home appliances and devices.
            Find trusted technicians with FixMate.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">Quick Links</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link href="/">Home</Link>
            <Link href="/services">Services</Link>
            <Link href="/about">About Us</Link>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">Account</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link href="/sign-in">Sign In</Link>
            <Link href="/sign-up">Create Account</Link>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">Contact</h3>
          <p className="mt-4 text-sm leading-7 text-gray-400">
            Need help with a repair?
            <br />
            Find a technician through FixMate.
          </p>
        </div>
      </div>

      <div className="border-t border-gray-800 px-5 py-5 text-center text-sm text-gray-500">
        © 2026 FixMate. All rights reserved.
      </div>
    </footer>
  );
}
