
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Transaction = {
  _id: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  serviceTitle: string;
  amount: number;
  currency: string;
  transactionId: string;
  paidAt: string;
};

type TransactionResponse = {
  transactions: Transaction[];
  totalRevenue: number;
  totalTransactions: number;
};

export default function AdminTransactionsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please sign in again");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/transactions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data: TransactionResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          (data as unknown as { message?: string }).message ||
            "Failed to fetch transactions"
        );
      }

      setTransactions(data.transactions);
      setTotalRevenue(data.totalRevenue);
      setTotalTransactions(data.totalTransactions);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to fetch transactions"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && session?.user) {
      const timer = setTimeout(() => {
        void fetchTransactions();
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [isPending, session, fetchTransactions]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) =>
    `$${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-gray-50">
        <span className="loading loading-spinner loading-lg text-emerald-600" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="py-20 text-center text-gray-600">
        Please sign in to continue.
      </div>
    );
  }

  if ((session.user as { role?: string }).role !== "admin") {
    return (
      <div className="py-20 text-center text-gray-600">
        You are not authorized to access this page.
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="mb-7 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
        >
          <span>←</span>
          Back to Admin Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-bold tracking-wider text-emerald-600">
            ADMIN PANEL
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Transactions
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor successful payments and total revenue.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Revenue
              </p>

              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl font-bold text-emerald-600">
                $
              </span>
            </div>

            <h2 className="mt-4 text-3xl font-bold text-emerald-600">
              {formatCurrency(totalRevenue)}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Revenue from successful payments
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Transactions
              </p>

              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                💳
              </span>
            </div>

            <h2 className="mt-4 text-3xl font-bold text-gray-900">
              {totalTransactions}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Successfully completed payments
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Payment Records
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View customer payments and transaction details.
              </p>
            </div>

            <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {transactions.length} transactions
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <span className="loading loading-spinner loading-lg text-emerald-600" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-3xl">
                💳
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No transactions found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Successful payments will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead>
                  <tr className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Technician</th>
                    <th className="px-5 py-4">Service</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Transaction ID</th>
                    <th className="px-5 py-4">Payment Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction._id}
                      className="transition hover:bg-emerald-50/30"
                    >
                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-900">
                          {transaction.customerName || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {transaction.customerEmail}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-800">
                          {transaction.technicianName || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {transaction.technicianEmail || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-800">
                          {transaction.serviceTitle || "N/A"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5">
                        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
                          {formatCurrency(transaction.amount)}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <p
                          title={transaction.transactionId}
                          className="max-w-48 truncate text-xs font-medium text-gray-600"
                        >
                          {transaction.transactionId || "N/A"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600">
                        {transaction.paidAt
                          ? formatDate(transaction.paidAt)
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && transactions.length > 0 && (
            <div className="border-t border-gray-100 px-6 py-4">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-800">
                  {transactions.length}
                </span>{" "}
                successful transactions
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
