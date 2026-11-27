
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
}

const categories = [
  { name: "Electronics", icon: "💻", description: "Laptop and computer repair" },
  { name: "Home Appliances", icon: "🏠", description: "Appliance maintenance" },
  { name: "Plumbing", icon: "🔧", description: "Water and pipe repair" },
  { name: "Electrical", icon: "💡", description: "Electrical repair services" },
  { name: "Mobile Repair", icon: "📱", description: "Smartphone repair" },
  { name: "AC Repair", icon: "❄️", description: "Cooling and AC services" },
];

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

        const response = await fetch(`${apiUrl}/api/services`);

        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }

        const data = await response.json();
        setServices(Array.isArray(data) ? data.slice(0, 6) : []);
      } catch (error) {
        console.error("Service loading error:", error);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <div className="bg-white">
      <section className="overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-green-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28 lg:px-8">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
              Your trusted repair partner
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
              Expert Repair Services,
              <span className="block text-emerald-600">
                Right at Your Doorstep.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
              Get your home appliances and electronic devices repaired by
              trusted professionals. Find the right technician and book
              your repair service easily.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="rounded-xl bg-emerald-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700"
              >
                Explore Services
              </Link>

              <Link
                href="/sign-up"
                className="rounded-xl border border-gray-300 bg-white px-7 py-3.5 font-semibold text-gray-800 transition hover:border-emerald-600 hover:text-emerald-700"
              >
                Join FixMate
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-8">
              <div>
                <p className="text-2xl font-extrabold text-gray-900">12+</p>
                <p className="mt-1 text-sm text-gray-500">Available Services</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900">2+</p>
                <p className="mt-1 text-sm text-gray-500">Expert Technicians</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900">24/7</p>
                <p className="mt-1 text-sm text-gray-500">Easy Booking</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-emerald-600 p-3 shadow-2xl shadow-emerald-200">
              <img
                src="https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1000&q=85"
                alt="Technician repairing an electronic device"
                className="h-80 w-full rounded-2xl object-cover sm:h-[440px]"
              />
            </div>

            <div className="absolute -bottom-6 -left-3 rounded-2xl bg-white p-5 shadow-xl sm:-left-8">
              <p className="text-sm font-medium text-gray-500">
                Reliable repair support
              </p>
              <p className="mt-1 text-lg font-bold text-gray-900">
                Your home, our care.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
            What do you need?
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
            Browse by Category
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Find the right repair service for your home and electronic devices.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/services?category=${encodeURIComponent(category.name)}`}
              className="rounded-2xl border border-gray-100 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
            >
              <span className="text-4xl">{category.icon}</span>
              <h3 className="mt-4 font-bold text-gray-900">
                {category.name}
              </h3>
              <p className="mt-2 text-xs leading-5 text-gray-500">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
                Our services
              </p>
              <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
                Popular Repair Services
              </h2>
              <p className="mt-3 text-gray-600">
                Explore repair services offered by our technicians.
              </p>
            </div>

            <Link
              href="/services"
              className="font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View All Services →
            </Link>
          </div>

          {loading ? (
            <p className="py-16 text-center text-gray-500">
              Loading services...
            </p>
          ) : services.length > 0 ? (
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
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
                    <p className="text-sm font-semibold text-emerald-600">
                      {service.category}
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-gray-900">
                      {service.title}
                    </h3>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600">
                      {service.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                      <div>
                        <p className="text-xs text-gray-500">Starting from</p>
                        <p className="text-lg font-extrabold text-gray-900">
                          ${service.basePrice}
                        </p>
                      </div>

                      <Link
                        href={`/services/${service._id}`}
                        className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
              <p className="text-lg font-semibold text-gray-800">
                Services are currently unavailable.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Please make sure the FixMate backend is running.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-emerald-700 px-5 py-16 text-center text-white">
        <h2 className="text-3xl font-extrabold">Ready to Fix It?</h2>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-emerald-50">
          Find a trusted technician and get your repair request started today.
        </p>
        <Link
          href="/services"
          className="mt-8 inline-block rounded-xl bg-white px-7 py-3.5 font-bold text-emerald-700 transition hover:bg-emerald-50"
        >
          Find a Service
        </Link>
      </section>
    </div>
  );
}
