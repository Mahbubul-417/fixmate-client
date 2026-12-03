
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [profileOpen, setProfileOpen] = useState(false);

  const user = session?.user;
  const initial = user?.name?.trim().charAt(0).toUpperCase() || "U";
  const role = user?.role;

  const handleSignOut = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message || "Could not sign out.");
      }

      setProfileOpen(false);

      toast.success("Signed out successfully!", {
        duration: 4000,
      });

      router.push("/");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not sign out. Please try again.",
        { duration: 4000 }
      );
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-emerald-700"
        >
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
          {!isPending && !user && (
            <>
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
                Sign Up
              </Link>
            </>
          )}

          {!isPending && user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-full border border-gray-200 p-1.5 pr-3 transition hover:bg-gray-50"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt="Profile"
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                    {initial}
                  </span>
                )}

                <span className="hidden max-w-32 truncate text-sm font-semibold text-gray-700 sm:block">
                  {user.name}
                </span>

                <span className="text-xs text-gray-500">▼</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 z-50 w-64 rounded-xl border border-gray-100 bg-white p-4 shadow-xl">
                  <p className="truncate font-semibold text-gray-900">
                    {user.name}
                  </p>

                  <p className="mb-3 truncate text-sm text-gray-500">
                    {user.email}
                  </p>

                  <div className="mb-3 border-t border-gray-100 pt-3">
                    <Link
                      href="/profile/update"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      Edit Profile
                    </Link>
                  </div>

                  <div className="mb-3 border-t border-gray-100 pt-3">
                    <p className="mb-2 text-xs font-semibold uppercase text-gray-400">
                      {role || "User"} Dashboard
                    </p>

                    {role === "customer" && (
                      <Link
                        href="/dashboard/customer"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        My Bookings
                      </Link>
                    )}

                    {role === "technician" && (
                      <>
                        <Link
                          href="/dashboard/technician"
                          onClick={() => setProfileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          Technician Dashboard
                        </Link>

                        <Link
                          href="/dashboard/technician/manage"
                          onClick={() => setProfileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          Manage My Services
                        </Link>

                        <Link
                          href="/dashboard/technician/services/new"
                          onClick={() => setProfileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          Add New Service
                        </Link>
                      </>
                    )}

                    {role === "admin" && (
                      <Link
                        href="/dashboard/admin"
                        onClick={() => setProfileOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full rounded-lg bg-red-50 px-4 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
