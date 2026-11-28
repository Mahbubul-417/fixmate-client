
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Service {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: number;
  serviceMode: string;
  technicianName: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [serviceMode, setServiceMode] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load available categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/services`);

        if (!response.ok) return;

        const data = await response.json();

        if (Array.isArray(data)) {
          setCategories([
            ...new Set(
              data.map((service: Service) => service.category)
            ),
          ]);
        }
      } catch (error) {
        console.error("Category loading error:", error);
      }
    };

    loadCategories();
  }, []);

  // Load services with server-side filters
  useEffect(() => {
    const controller = new AbortController();

    const loadServices = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (search.trim()) params.set("search", search.trim());
        if (category) params.set("category", category);
        if (serviceMode) params.set("serviceMode", serviceMode);
        if (sort) params.set("sort", sort);

        const response = await fetch(
          `${API_URL}/api/services?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to load services");
        }

        const data = await response.json();

        setServices(Array.isArray(data) ? data : []);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Service loading error:", error);
        setError("Unable to load services. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadServices();

    return () => controller.abort();
  }, [search, category, serviceMode, sort]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setServiceMode("");
    setSort("newest");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-emerald-700 px-5 py-16 text-center text-white">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-200">
          FixMate Services
        </p>

        <h1 className="mt-3 text-4xl font-extrabold">
          Find the Right Repair Service
        </h1>

        <p className="mx-auto mt-4 max-w-2xl leading-7 text-emerald-50">
          Browse our available repair services and find a trusted technician
          for your needs.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="search"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Search Services
              </label>

              <input
                id="search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by service name..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Category
              </label>

              <select
                id="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
              >
                <option value="">All Categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="serviceMode"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Service Mode
              </label>

              <select
                id="serviceMode"
                value={serviceMode}
                onChange={(event) => setServiceMode(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
              >
                <option value="">All Modes</option>
                <option value="Home Visit">Home Visit</option>
                <option value="Shop Drop-off">Shop Drop-off</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sort"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Sort By
              </label>

              <select
                id="sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={clearFilters}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-emerald-600 hover:text-emerald-700"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            Available Services
          </h2>

          {!loading && (
            <p className="text-sm text-gray-500">
              {services.length} services found
            </p>
          )}
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading services...
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              onClick={() => setSort((current) => current)}
              className="mt-4 text-sm font-semibold text-emerald-700"
            >
              Please refresh the page to try again.
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <h3 className="text-xl font-bold text-gray-800">
              No Services Found
            </h3>
            <p className="mt-2 text-gray-500">
              Try changing your search or filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-52 w-full object-cover"
                />

                <div className="p-6">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {service.category}
                  </span>

                  <h3 className="mt-4 text-xl font-bold text-gray-900">
                    {service.title}
                  </h3>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600">
                    {service.description}
                  </p>

                  <div className="mt-5 space-y-2 text-sm text-gray-500">
                    <p>Technician: {service.technicianName}</p>
                    <p>Duration: {service.estimatedDuration} minutes</p>
                    <p>Mode: {service.serviceMode}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                    <div>
                      <p className="text-xs text-gray-500">Starting from</p>
                      <p className="text-xl font-extrabold text-gray-900">
                        ${service.basePrice}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
