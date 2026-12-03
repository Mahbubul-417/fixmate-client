
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-white px-6 py-16">
      <div className="mx-auto max-w-xl text-center">
        {/* Repair tools illustration */}
        <div className="relative mx-auto mb-8 flex h-64 w-64 items-center justify-center rounded-full bg-emerald-50">
          <div className="absolute h-48 w-48 rounded-full border-2 border-dashed border-emerald-200" />

          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative h-44 w-44"
          >
            <path
              d="M75 35L90 50L80 65L65 50L75 35Z"
              fill="#059669"
            />
            <path
              d="M83 58L140 115C145 120 145 128 140 133C135 138 127 138 122 133L65 76"
              stroke="#047857"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M118 35C106 47 108 66 120 78C132 90 151 91 164 80L143 59L155 47L176 68C187 42 161 16 135 27"
              stroke="#059669"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M35 145L85 95L105 115L55 165C49 171 39 171 33 165C27 159 29 151 35 145Z"
              fill="#10B981"
            />
            <circle cx="45" cy="155" r="5" fill="white" />
            <path
              d="M24 30L30 18M30 30L42 30M170 145L176 133M176 145L188 145"
              stroke="#34D399"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="35" cy="90" r="4" fill="#34D399" />
            <circle cx="165" cy="110" r="5" fill="#34D399" />
          </svg>

          <span className="absolute -right-1 top-7 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white shadow-lg">
            Oops!
          </span>
        </div>

        <p className="text-7xl font-extrabold tracking-tight text-emerald-600">
          404
        </p>

        <h1 className="mt-4 text-3xl font-extrabold text-gray-900">
          Looks Like Something Is Missing!
        </h1>

        <p className="mx-auto mt-4 max-w-md leading-7 text-gray-500">
          The page you are looking for does not exist or may have been moved.
          Do not worry, let us get you back on track.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-8 py-4 font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-xl"
        >
          <span>←</span> Back to Home
        </Link>
      </div>
    </main>
  );
}
