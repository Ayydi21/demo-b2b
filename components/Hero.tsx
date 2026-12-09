import Link from "next/link";

export default function Hero() {
  return (
    <section
      className="relative text-white"
      style={{
        backgroundImage:
          "url('/banners/banner1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Dark Overlay */}

      <div className="absolute inset-0 bg-black/50" />

      <div className="relative max-w-7xl mx-auto px-8 py-28">

        <div className="max-w-3xl">

          <div className="inline-block bg-yellow-500 text-black px-4 py-2 rounded-full font-semibold mb-5">
            ✨ Premium Jewellery Collection
          </div>

          <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
            RAJKOS Jewels LLP
          </h1>

          <p className="mt-6 text-xl lg:text-2xl text-gray-100">
            Discover premium gold and
            jewellery collections crafted
            for trusted dealers, retailers,
            and wholesale partners.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">

            <Link
              href="/products"
              className="
                bg-white
                text-black
                px-6
                py-3
                rounded-lg
                font-semibold
                hover:bg-yellow-100
                transition
              "
            >
              Shop Collection
            </Link>

            <Link
              href="/wishlist"
              className="
                border
                border-white
                px-6
                py-3
                rounded-lg
                font-semibold
                hover:bg-white/10
                transition
              "
            >
              View Wishlist
            </Link>

          </div>

        </div>

      </div>

    </section>
  );
}
