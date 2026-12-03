
import Link from "next/link";

const features = [
  {
    icon: "🔧",
    title: "Skilled Technicians",
    description:
      "Connect with technicians who offer professional repair and maintenance services.",
  },
  {
    icon: "📅",
    title: "Easy Booking",
    description:
      "Find the service you need and submit a repair request in just a few steps.",
  },
  {
    icon: "💳",
    title: "Convenient Payments",
    description:
      "Complete your service payments conveniently through our online payment system.",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose a Service",
    description: "Browse our available repair services and select what you need.",
    icon: "🔍",
  },
  {
    number: "02",
    title: "Book a Technician",
    description: "Submit your repair request with your details and preferred date.",
    icon: "📋",
  },
  {
    number: "03",
    title: "Get It Fixed",
    description: "Connect with your technician and get your repair completed.",
    icon: "🛠️",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-white text-gray-900">
      {/* Hero */}
      <section className="bg-gradient-to-br from-emerald-50 via-white to-green-50 px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <div>
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
              About FixMate
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Making Home Repairs
              <span className="block text-emerald-600">
                Simple & Stress-Free.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 md:text-lg">
              FixMate connects customers with skilled technicians, making it
              easier to find reliable repair services and manage your repair
              requests in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-4 font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-xl"
              >
                Explore Services <span>→</span>
              </Link>

              <Link
                href="/"
                className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-7 py-4 font-semibold text-gray-700 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-600 hover:text-emerald-700 hover:shadow-md"
              >
                Back to Home
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-10">
              <div>
                <p className="text-3xl font-extrabold text-emerald-600">Easy</p>
                <p className="mt-1 text-sm text-gray-500">Service Booking</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-emerald-600">Skilled</p>
                <p className="mt-1 text-sm text-gray-500">Technicians</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-emerald-600">Secure</p>
                <p className="mt-1 text-sm text-gray-500">Payments</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2rem] bg-emerald-100" />

            <div className="relative overflow-hidden rounded-3xl border-8 border-white bg-emerald-600 p-8 shadow-2xl">
              <div className="rounded-2xl bg-white p-7">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-emerald-600">
                      Welcome to FixMate
                    </p>
                    <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                      How can we help?
                    </h2>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-3xl">
                    🛠️
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  {[
                    ["❄️", "AC Repair"],
                    ["⚡", "Electrical"],
                    ["🚿", "Plumbing"],
                    ["🔧", "Appliance Repair"],
                  ].map(([icon, title]) => (
                    <div
                      key={title}
                      className="rounded-xl border border-gray-100 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:bg-emerald-50"
                    >
                      <span className="text-3xl">{icon}</span>
                      <p className="mt-3 text-sm font-bold text-gray-800">
                        {title}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-4">
                  <span className="text-2xl">✓</span>
                  <div>
                    <p className="text-sm font-bold text-emerald-800">
                      Repair made easier
                    </p>
                    <p className="text-xs text-emerald-700">
                      Everything in one place
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-bold uppercase tracking-widest text-emerald-600">
              Who We Are
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">
              Your Everyday Repair Partner
            </h2>
            <p className="mt-5 leading-8 text-gray-600">
              FixMate is a repair service platform built to make finding
              technicians easier. We bring customers and service professionals
              together through a simple and convenient online experience.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-emerald-300 hover:shadow-xl"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl transition-all duration-300 group-hover:bg-emerald-600 group-hover:scale-110">
                  {feature.icon}
                </div>

                <h3 className="mt-6 text-xl font-bold text-gray-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-gray-50 px-6 py-20 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-widest text-emerald-600">
              Our Mission
            </p>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">
              Bringing Customers and Technicians Together
            </h2>

            <p className="mt-6 leading-8 text-gray-600">
              We believe getting a repair done should be simple. Our goal is to
              provide a platform where customers can discover services, request
              bookings, and manage their repair needs, while technicians can
              offer their expertise and manage service requests.
            </p>

            <Link
              href="/services"
              className="mt-8 inline-flex items-center gap-2 font-bold text-emerald-700 transition-all hover:gap-4 hover:text-emerald-800"
            >
              Discover our services <span>→</span>
            </Link>
          </div>

          <div className="rounded-3xl bg-emerald-600 p-8 text-white shadow-xl md:p-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-4xl">
              🤝
            </div>

            <h3 className="mt-7 text-3xl font-extrabold">
              Better Connections. Easier Repairs.
            </h3>

            <p className="mt-5 leading-8 text-emerald-50">
              We want to make repair services more accessible and convenient
              through technology, helping customers find solutions and
              technicians reach more people.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-emerald-600">
              Simple Process
            </p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              How FixMate Works
            </h2>
            <p className="mt-4 text-gray-600">
              Getting your repair started takes only three simple steps.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative rounded-2xl border border-gray-200 bg-white p-8 transition-all duration-300 hover:-translate-y-2 hover:border-emerald-300 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-extrabold text-emerald-100">
                    {step.number}
                  </span>
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                    {step.icon}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-7 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-700 px-6 py-20 text-center text-white md:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-extrabold md:text-5xl">
            Ready to Fix It?
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-8 text-emerald-50">
            Explore our available services and find the right technician for
            your repair needs.
          </p>

          <Link
            href="/services"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-emerald-700 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-50 hover:shadow-xl"
          >
            Explore Services <span>→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
