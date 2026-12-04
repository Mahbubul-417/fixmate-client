
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type AdminStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalTechnicians: 0,
    pendingServices: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/admin/stats`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load dashboard statistics."
        );
      }

      setStats(result);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/sign-in");
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/");
      return;
    }

    Promise.resolve().then(() => fetchStats());
  }, [isPending, session, router, fetchStats]);

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading dashboard...</p>
      </main>
    );
  }

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "Registered users on FixMate",
      color: "text-emerald-600",
      icon: "👥",
    },
    {
      title: "Total Technicians",
      value: stats.totalTechnicians,
      description: "Registered technicians",
      color: "text-blue-600",
      icon: "🛠️",
    },
    {
      title: "Pending Services",
      value: stats.pendingServices,
      description: "Services waiting for approval",
      color: "text-amber-600",
      icon: "⏳",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="font-semibold text-emerald-600">
            ADMIN PANEL
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Admin Overview
          </h1>
          <p className="mt-2 text-gray-500">
            Monitor users, technicians, and service submissions.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-600">
                  {card.title}
                </p>
                <span className="text-3xl">{card.icon}</span>
              </div>

              <p className={`mt-5 text-4xl font-bold ${card.color}`}>
                {card.value}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {card.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Admin Management
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Manage Users",
                description: "View users and manage their roles.",
                href: "/dashboard/admin/users",
              },
              {
                title: "Service Approval",
                description: "Review and approve technician services.",
                href: "/dashboard/admin/services",
              },
              {
                title: "All Bookings",
                description: "View all customer bookings.",
                href: "/dashboard/admin/bookings",
              },
              {
                title: "Transactions",
                description: "View payments and total revenue.",
                href: "/dashboard/admin/transactions",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl border border-gray-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
              >
                <h3 className="font-bold text-gray-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  {item.description}
                </p>
                <span className="mt-4 inline-block font-semibold text-emerald-600">
                  Open page →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
